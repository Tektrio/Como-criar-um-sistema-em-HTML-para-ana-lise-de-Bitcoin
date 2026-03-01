import { useState } from 'react';
import { useApiKeys } from '@/contexts/ApiKeysContext';
import { Button } from '@/components/ui/button';
import { Settings, Eye, EyeOff, Save, ShieldAlert, X } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { keys, setKeys } = useApiKeys();
  const [form, setForm] = useState(keys);
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});

  if (!open) return null;

  const toggleShow = (key: string) => setShowKeys(prev => ({ ...prev, [key]: !prev[key] }));

  const handleSave = () => {
    setKeys(form);
    toast.success('Chaves salvas com sucesso!');
  };

  const fields = [
    { id: 'openRouter', label: 'OpenRouter API Key', placeholder: 'sk-or-v1-...', required: true },
    { id: 'youtube', label: 'YouTube Data API Key', placeholder: 'AIza...', required: false },
    { id: 'bingxKey', label: 'BingX API Key', placeholder: 'Sua API Key da BingX', required: false },
    { id: 'bingxSecret', label: 'BingX Secret Key', placeholder: 'Sua Secret Key da BingX', required: false },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-lg mx-4 terminal-card border-primary/30 p-6 animate-fade-in-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Settings className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Configurar Chaves de API</h2>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-start gap-3 p-3 rounded-md bg-destructive/10 border border-destructive/30 mb-6">
          <ShieldAlert className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
          <p className="text-xs text-destructive/90 leading-relaxed">
            As chaves são armazenadas apenas no localStorage do seu navegador. Esta aplicação é para uso pessoal.
            Use chaves com permissões restritas (somente leitura para BingX).
          </p>
        </div>

        <div className="space-y-4">
          {fields.map(field => (
            <div key={field.id}>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5 uppercase tracking-wider">
                {field.label} {field.required && <span className="text-destructive">*</span>}
              </label>
              <div className="relative">
                <input
                  type={showKeys[field.id] ? 'text' : 'password'}
                  value={(form as any)[field.id]}
                  onChange={e => setForm(prev => ({ ...prev, [field.id]: e.target.value }))}
                  placeholder={field.placeholder}
                  className="cyber-input w-full pr-10"
                />
                <button
                  onClick={() => toggleShow(field.id)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showKeys[field.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>

        <Button onClick={handleSave} className="w-full mt-6 bg-primary hover:bg-primary/90 text-primary-foreground font-medium">
          <Save className="w-4 h-4 mr-2" />
          Salvar Configurações
        </Button>
      </div>
    </div>
  );
}
