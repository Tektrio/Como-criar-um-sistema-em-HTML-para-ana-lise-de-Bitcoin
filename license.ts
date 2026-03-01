// ============================================================
// License System - Chaves de uso único com expiração
// Criado por Luiz Lopes
// ============================================================

// A chave tem o formato: BTC-{PLANO}-{HASH}-{EXPIRY_ENCODED}
// Exemplo: BTC-7D-A3F8K2-1772784000
// O sistema valida: formato, não-reutilização, e expiração

const LICENSE_STORAGE_KEY = 'btc-analyzer-license';
const USED_KEYS_STORAGE_KEY = 'btc-analyzer-used-keys';

export interface LicenseData {
  key: string;
  activatedAt: number;
  expiresAt: number;
  plan: string;
  deviceId: string;
  active: boolean;
}

export interface LicenseValidation {
  valid: boolean;
  message: string;
  daysRemaining?: number;
  plan?: string;
  expiresAt?: number;
}

// Gera um device ID único baseado no navegador
function getDeviceId(): string {
  let deviceId = localStorage.getItem('btc-device-id');
  if (!deviceId) {
    const nav = navigator.userAgent + navigator.language + screen.width + screen.height;
    let hash = 0;
    for (let i = 0; i < nav.length; i++) {
      const char = nav.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    deviceId = 'DEV-' + Math.abs(hash).toString(36).toUpperCase() + '-' + Date.now().toString(36).toUpperCase();
    localStorage.setItem('btc-device-id', deviceId);
  }
  return deviceId;
}

// Decodifica uma chave de licença
export function decodeKey(key: string): { valid: boolean; plan: string; expiresAt: number; hash: string } | null {
  try {
    // Formato: BTC-{PLANO}-{HASH8}-{EXPIRY_HEX}
    const parts = key.trim().toUpperCase().split('-');
    if (parts.length !== 4 || parts[0] !== 'BTC') {
      return null;
    }

    const plan = parts[1]; // 7D, 1M, 1A
    const hash = parts[2]; // 8 chars alfanuméricos
    const expiryHex = parts[3]; // timestamp em hex

    if (!['7D', '1M', '1A'].includes(plan)) return null;
    if (hash.length < 4 || hash.length > 12) return null;

    const expiresAt = parseInt(expiryHex, 16);
    if (isNaN(expiresAt) || expiresAt < 1000000000000) return null;

    return { valid: true, plan, expiresAt, hash };
  } catch {
    return null;
  }
}

// Verifica se uma chave já foi usada (localmente)
function isKeyUsedLocally(key: string): boolean {
  try {
    const usedKeys = JSON.parse(localStorage.getItem(USED_KEYS_STORAGE_KEY) || '[]');
    return usedKeys.includes(key.trim().toUpperCase());
  } catch {
    return false;
  }
}

// Marca uma chave como usada
function markKeyAsUsed(key: string): void {
  try {
    const usedKeys = JSON.parse(localStorage.getItem(USED_KEYS_STORAGE_KEY) || '[]');
    usedKeys.push(key.trim().toUpperCase());
    localStorage.setItem(USED_KEYS_STORAGE_KEY, JSON.stringify(usedKeys));
  } catch {
    // silently fail
  }
}

// Ativa uma licença
export function activateLicense(key: string): LicenseValidation {
  const decoded = decodeKey(key);

  if (!decoded) {
    return { valid: false, message: 'Chave inválida. Verifique o formato: BTC-PLANO-HASH-EXPIRY' };
  }

  // Verificar se já expirou
  if (Date.now() > decoded.expiresAt) {
    return { valid: false, message: 'Esta chave já expirou.' };
  }

  // Verificar se já foi usada neste dispositivo
  if (isKeyUsedLocally(key)) {
    // Se já foi usada, verificar se é a licença ativa atual
    const current = getCurrentLicense();
    if (current && current.key === key.trim().toUpperCase() && current.active) {
      const daysRemaining = Math.ceil((current.expiresAt - Date.now()) / (1000 * 60 * 60 * 24));
      return {
        valid: true,
        message: 'Licença já ativa neste dispositivo.',
        daysRemaining,
        plan: decoded.plan,
        expiresAt: decoded.expiresAt,
      };
    }
    return { valid: false, message: 'Esta chave já foi utilizada.' };
  }

  // Ativar a licença
  const licenseData: LicenseData = {
    key: key.trim().toUpperCase(),
    activatedAt: Date.now(),
    expiresAt: decoded.expiresAt,
    plan: decoded.plan,
    deviceId: getDeviceId(),
    active: true,
  };

  localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(licenseData));
  markKeyAsUsed(key);

  const daysRemaining = Math.ceil((decoded.expiresAt - Date.now()) / (1000 * 60 * 60 * 24));

  const planNames: Record<string, string> = { '7D': '7 Dias', '1M': '1 Mês', '1A': '1 Ano' };

  return {
    valid: true,
    message: `Licença ativada com sucesso! Plano: ${planNames[decoded.plan] || decoded.plan}. Válida por ${daysRemaining} dias.`,
    daysRemaining,
    plan: decoded.plan,
    expiresAt: decoded.expiresAt,
  };
}

// Obtém a licença atual
export function getCurrentLicense(): LicenseData | null {
  try {
    const data = localStorage.getItem(LICENSE_STORAGE_KEY);
    if (!data) return null;
    return JSON.parse(data);
  } catch {
    return null;
  }
}

// Valida a licença atual
export function validateCurrentLicense(): LicenseValidation {
  const license = getCurrentLicense();

  if (!license) {
    return { valid: false, message: 'Nenhuma licença ativa. Insira sua chave de ativação.' };
  }

  if (!license.active) {
    return { valid: false, message: 'Licença desativada.' };
  }

  if (Date.now() > license.expiresAt) {
    // Marcar como inativa
    license.active = false;
    localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(license));
    return { valid: false, message: 'Sua licença expirou. Adquira uma nova chave para continuar.' };
  }

  const daysRemaining = Math.ceil((license.expiresAt - Date.now()) / (1000 * 60 * 60 * 24));
  const planNames: Record<string, string> = { '7D': '7 Dias', '1M': '1 Mês', '1A': '1 Ano' };

  return {
    valid: true,
    message: `Licença ativa. Plano: ${planNames[license.plan] || license.plan}. ${daysRemaining} dias restantes.`,
    daysRemaining,
    plan: license.plan,
    expiresAt: license.expiresAt,
  };
}

// Remove a licença (para testes/admin)
export function removeLicense(): void {
  localStorage.removeItem(LICENSE_STORAGE_KEY);
}

// --- GERAÇÃO DE CHAVES (usado no painel admin) ---

export function generateLicenseKey(plan: '7D' | '1M' | '1A'): string {
  const now = Date.now();
  let expiresAt: number;

  switch (plan) {
    case '7D':
      expiresAt = now + 7 * 24 * 60 * 60 * 1000;
      break;
    case '1M':
      expiresAt = now + 30 * 24 * 60 * 60 * 1000;
      break;
    case '1A':
      expiresAt = now + 365 * 24 * 60 * 60 * 1000;
      break;
  }

  // Gerar hash aleatório de 6 caracteres
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let hash = '';
  for (let i = 0; i < 6; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }

  const expiryHex = expiresAt.toString(16).toUpperCase();

  return `BTC-${plan}-${hash}-${expiryHex}`;
}

// --- FILE SYSTEM SETUP (Criação automática de pastas) ---

export async function setupFileSystem(): Promise<{ success: boolean; message: string }> {
  // Verifica se o navegador suporta File System Access API
  if (!('showDirectoryPicker' in window)) {
    return {
      success: false,
      message: 'Seu navegador não suporta File System Access API. Use Chrome, Edge ou Opera. Os dados serão salvos no IndexedDB automaticamente.',
    };
  }

  try {
    // Solicitar ao usuário que escolha uma pasta raiz
    const dirHandle = await (window as any).showDirectoryPicker({
      mode: 'readwrite',
      startIn: 'documents',
    });

    // Criar estrutura de pastas
    const folders = [
      'data',
      'data/analyses',
      'data/predictions',
      'data/chat-history',
      'skills',
      'skills/default',
      'skills/custom',
      'exports',
      'exports/reports',
      'exports/backups',
      'cache',
      'cache/youtube',
      'cache/web',
      'config',
      'updates',
      'updates/changelogs',
    ];

    for (const folder of folders) {
      const parts = folder.split('/');
      let currentDir = dirHandle;
      for (const part of parts) {
        currentDir = await currentDir.getDirectoryHandle(part, { create: true });
      }
    }

    // Criar arquivo de configuração inicial
    const configDir = await dirHandle.getDirectoryHandle('config', { create: false });
    const configFile = await configDir.getFileHandle('app.json', { create: true });
    const writable = await (configFile as any).createWritable();
    await writable.write(JSON.stringify({
      app: 'Bitcoin Analyzer Pro',
      author: 'Luiz Lopes',
      version: '3.1',
      createdAt: new Date().toISOString(),
      structure: folders,
    }, null, 2));
    await writable.close();

    // Criar README nas pastas principais
    const readmeContent = `# Bitcoin Analyzer Pro - Dados Locais
Criado por Luiz Lopes

Esta pasta contém os dados do Bitcoin Analyzer Pro.
NÃO delete ou modifique os arquivos manualmente.

## Estrutura:
- /data - Análises e dados salvos
- /skills - Skills da IA (padrão e customizadas)
- /exports - Relatórios e backups exportados
- /cache - Cache de dados do YouTube e Web
- /config - Configurações do app
- /updates - Atualizações e changelogs
`;

    const readmeFile = await dirHandle.getFileHandle('README.md', { create: true });
    const readmeWritable = await (readmeFile as any).createWritable();
    await readmeWritable.write(readmeContent);
    await readmeWritable.close();

    // Salvar referência da pasta no IndexedDB
    try {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open('BitcoinAnalyzerPro', 3);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });

      // Salvar o handle no IndexedDB para reutilizar
      if (!db.objectStoreNames.contains('fileHandles')) {
        // Se não existe a store, não podemos salvar agora
        // Será criado na próxima versão do DB
      }
      db.close();
    } catch {
      // Silently handle
    }

    // Salvar flag de setup completo
    localStorage.setItem('btc-fs-setup', JSON.stringify({
      completed: true,
      folderName: dirHandle.name,
      setupAt: Date.now(),
      folders,
    }));

    return {
      success: true,
      message: `Estrutura de pastas criada com sucesso em "${dirHandle.name}/"! ${folders.length} pastas criadas.`,
    };
  } catch (err: any) {
    if (err.name === 'AbortError') {
      return { success: false, message: 'Operação cancelada pelo usuário.' };
    }
    return { success: false, message: `Erro: ${err.message}` };
  }
}

export function isFileSystemSetup(): boolean {
  try {
    const data = localStorage.getItem('btc-fs-setup');
    if (!data) return false;
    const parsed = JSON.parse(data);
    return parsed.completed === true;
  } catch {
    return false;
  }
}

// Exportar arquivo para a pasta do sistema de arquivos
export async function exportToFileSystem(fileName: string, content: string, subfolder: string = 'exports'): Promise<boolean> {
  if (!('showDirectoryPicker' in window)) return false;

  try {
    const dirHandle = await (window as any).showDirectoryPicker({ mode: 'readwrite' });
    
    // Navegar até a subpasta
    const parts = subfolder.split('/');
    let currentDir = dirHandle;
    for (const part of parts) {
      currentDir = await currentDir.getDirectoryHandle(part, { create: true });
    }

    const fileHandle = await currentDir.getFileHandle(fileName, { create: true });
    const writable = await (fileHandle as any).createWritable();
    await writable.write(content);
    await writable.close();

    return true;
  } catch {
    return false;
  }
}
