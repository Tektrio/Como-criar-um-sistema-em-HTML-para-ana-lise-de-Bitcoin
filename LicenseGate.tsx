// ============================================================
// License Gate - Tela de ativação de licença
// Bloqueia o acesso ao app até que uma chave válida seja inserida
// Criado por Luiz Lopes
// ============================================================

import { useState, useEffect, type ReactNode } from 'react';
import { validateCurrentLicense, activateLicense, setupFileSystem, isFileSystemSetup, type LicenseValidation } from '@/lib/license';
import { Shield, Key, CheckCircle, XCircle, AlertTriangle, FolderOpen, Clock, Sparkles, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface LicenseGateProps {
  children: ReactNode;
}

export default function LicenseGate({ children }: LicenseGateProps) {
  const [licenseStatus, setLicenseStatus] = useState<LicenseValidation | null>(null);
  const [keyInput, setKeyInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);
  const [fsSetup, setFsSetup] = useState(false);
  const [settingUpFs, setSettingUpFs] = useState(false);
  const [showFirstRun, setShowFirstRun] = useState(false);

  useEffect(() => {
    const status = validateCurrentLicense();
    setLicenseStatus(status);
    setFsSetup(isFileSystemSetup());
    setLoading(false);

    // Verificar se é o primeiro uso
    if (!status.valid && !localStorage.getItem('btc-first-run-seen')) {
      setShowFirstRun(true);
    }

    // Re-validar a cada minuto
    const interval = setInterval(() => {
      const s = validateCurrentLicense();
      setLicenseStatus(s);
      if (!s.valid && licenseStatus?.valid) {
        toast.error('Sua licença expirou!');
      }
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const handleActivate = () => {
    if (!keyInput.trim()) {
      toast.error('Insira uma chave de licença');
      return;
    }

    setActivating(true);
    // Pequeno delay para UX
    setTimeout(() => {
      const result = activateLicense(keyInput.trim());
      setLicenseStatus(result);

      if (result.valid) {
        toast.success(result.message);
        localStorage.setItem('btc-first-run-seen', 'true');
        setShowFirstRun(false);
      } else {
        toast.error(result.message);
      }
      setActivating(false);
    }, 800);
  };

  const handleSetupFs = async () => {
    setSettingUpFs(true);
    const result = await setupFileSystem();
    setFsSetup(result.success);
    if (result.success) {
      toast.success(result.message);
    } else {
      toast.info(result.message);
    }
    setSettingUpFs(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center animate-pulse">
            <Terminal className="w-6 h-6 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground font-mono">Verificando licença...</p>
        </div>
      </div>
    );
  }

  // Se a licença é válida, mostrar o app
  if (licenseStatus?.valid) {
    return (
      <>
        {/* Banner de expiração se faltam menos de 3 dias */}
        {licenseStatus.daysRemaining !== undefined && licenseStatus.daysRemaining <= 3 && (
          <div className="sticky top-0 z-50 bg-neon-yellow/10 border-b border-neon-yellow/30 px-4 py-2">
            <div className="container flex items-center justify-center gap-2">
              <AlertTriangle className="w-4 h-4 text-neon-yellow" />
              <p className="text-xs text-neon-yellow font-medium">
                Sua licença expira em {licenseStatus.daysRemaining} dia{licenseStatus.daysRemaining !== 1 ? 's' : ''}. 
                Renove para continuar usando o Bitcoin Analyzer Pro.
              </p>
            </div>
          </div>
        )}
        {children}
      </>
    );
  }

  // Tela de ativação de licença
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-6">
        {/* Logo / Header */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-primary/20 to-neon-cyan/20 border border-primary/30 flex items-center justify-center">
            <Terminal className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Bitcoin Analyzer Pro</h1>
          <p className="text-sm text-muted-foreground">por <span className="text-primary">Luiz Lopes</span></p>
        </div>

        {/* First Run Welcome */}
        {showFirstRun && (
          <div className="p-4 rounded-xl bg-gradient-to-br from-primary/5 to-neon-cyan/5 border border-primary/20 space-y-3 animate-fade-in-up">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Bem-vindo ao Bitcoin Analyzer Pro!</h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Este é um sistema avançado de análise de Bitcoin com IA que inclui: análise de links e vídeos do YouTube com transcrição, 
              pesquisa web e redes sociais em tempo real, previsões futuras, sistema de skills personalizáveis, 
              integração com BingX Exchange, memória persistente e auto-evolução.
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Para começar, insira sua chave de licença abaixo. Se você ainda não tem uma, 
              entre em contato com <span className="text-primary">Luiz Lopes</span> para adquirir.
            </p>
          </div>
        )}

        {/* License Activation Card */}
        <div className="terminal-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center">
              <Key className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">Ativação de Licença</h2>
              <p className="text-[10px] text-muted-foreground">Insira sua chave para desbloquear o app</p>
            </div>
          </div>

          {/* Key Input */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground font-medium">Chave de Licença</label>
            <input
              type="text"
              value={keyInput}
              onChange={e => setKeyInput(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleActivate()}
              placeholder="BTC-7D-XXXXXX-XXXXXXXXXX"
              className="cyber-input w-full text-center tracking-widest font-mono text-sm"
              autoFocus
            />
            <p className="text-[10px] text-muted-foreground/60 text-center">
              Formato: BTC-PLANO-CÓDIGO-VALIDADE
            </p>
          </div>

          {/* Error Message */}
          {licenseStatus && !licenseStatus.valid && keyInput && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-destructive/10 border border-destructive/20">
              <XCircle className="w-4 h-4 text-destructive shrink-0" />
              <p className="text-xs text-destructive">{licenseStatus.message}</p>
            </div>
          )}

          {/* Activate Button */}
          <Button
            onClick={handleActivate}
            disabled={activating || !keyInput.trim()}
            className="w-full bg-gradient-to-r from-primary to-neon-cyan hover:from-primary/90 hover:to-neon-cyan/90 text-black font-semibold"
          >
            {activating ? (
              <><Shield className="w-4 h-4 mr-2 animate-pulse" /> Validando...</>
            ) : (
              <><Shield className="w-4 h-4 mr-2" /> Ativar Licença</>
            )}
          </Button>
        </div>

        {/* File System Setup (opcional) */}
        <div className="terminal-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-neon-green" />
              <span className="text-xs font-medium text-foreground">Configurar Pasta Local</span>
            </div>
            {fsSetup && (
              <span className="flex items-center gap-1 text-[10px] text-neon-green">
                <CheckCircle className="w-3 h-3" /> Configurado
              </span>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground">
            Opcional: crie uma estrutura de pastas no seu pendrive/computador para armazenar dados localmente. 
            O app funciona sem isso (usa IndexedDB do navegador).
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSetupFs}
            disabled={settingUpFs}
            className="w-full"
          >
            {settingUpFs ? (
              <><FolderOpen className="w-3.5 h-3.5 mr-2 animate-pulse" /> Criando pastas...</>
            ) : fsSetup ? (
              <><CheckCircle className="w-3.5 h-3.5 mr-2" /> Reconfigurar Pastas</>
            ) : (
              <><FolderOpen className="w-3.5 h-3.5 mr-2" /> Escolher Pasta e Criar Estrutura</>
            )}
          </Button>
        </div>

        {/* Plans Info */}
        <div className="terminal-card p-4 space-y-3">
          <p className="text-xs font-medium text-foreground flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" /> Planos Disponíveis
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { plan: '7 Dias', code: '7D', color: 'text-neon-yellow', bg: 'bg-neon-yellow/10 border-neon-yellow/20' },
              { plan: '1 Mês', code: '1M', color: 'text-primary', bg: 'bg-primary/10 border-primary/20' },
              { plan: '1 Ano', code: '1A', color: 'text-neon-green', bg: 'bg-neon-green/10 border-neon-green/20' },
            ].map(p => (
              <div key={p.code} className={`p-3 rounded-lg border text-center ${p.bg}`}>
                <p className={`text-sm font-bold ${p.color}`}>{p.plan}</p>
                <p className="text-[10px] text-muted-foreground mt-1">BTC-{p.code}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-[10px] text-muted-foreground/50 font-mono">
          Bitcoin Analyzer Pro v3.1 · Criado por Luiz Lopes · 100% Frontend · Sem Backend
        </p>
      </div>
    </div>
  );
}
