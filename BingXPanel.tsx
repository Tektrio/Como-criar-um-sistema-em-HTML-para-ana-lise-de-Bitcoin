import { useState } from 'react';
import { useApiKeys } from '@/contexts/ApiKeysContext';
import { getBingXBalance, type BingXBalance } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Wallet, Loader2, RefreshCw, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

export default function BingXPanel() {
  const { keys, hasBingX } = useApiKeys();
  const [balances, setBalances] = useState<BingXBalance[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fetched, setFetched] = useState(false);

  const handleFetch = async () => {
    if (!hasBingX) {
      toast.error('Configure suas chaves da BingX primeiro!');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await getBingXBalance(keys.bingxKey, keys.bingxSecret);
      setBalances(result);
      setFetched(true);
      if (result.length === 0) {
        toast.info('Nenhum saldo encontrado na conta.');
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao conectar com a BingX');
      toast.error('Erro ao buscar dados da BingX. Verifique suas chaves e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="terminal-card p-5 space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-md bg-neon-cyan/15 flex items-center justify-center">
          <Wallet className="w-4 h-4 text-neon-cyan" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">BingX Exchange</h3>
          <p className="text-xs text-muted-foreground">Consulte saldo e posições (somente leitura)</p>
        </div>
      </div>

      {!hasBingX && (
        <div className="flex items-start gap-3 p-3 rounded-md bg-neon-yellow/5 border border-neon-yellow/20">
          <AlertTriangle className="w-4 h-4 text-neon-yellow shrink-0 mt-0.5" />
          <p className="text-xs text-neon-yellow/80">
            Configure sua API Key e Secret Key da BingX nas configurações. Use chaves com permissão somente leitura.
          </p>
        </div>
      )}

      <Button
        onClick={handleFetch}
        disabled={loading || !hasBingX}
        variant="outline"
        className="w-full border-neon-cyan/30 text-neon-cyan hover:bg-neon-cyan/10"
      >
        {loading ? (
          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Consultando...</>
        ) : (
          <><RefreshCw className="w-4 h-4 mr-2" /> Consultar Saldo</>
        )}
      </Button>

      {error && (
        <div className="p-3 rounded-md bg-destructive/10 border border-destructive/30 animate-fade-in-up">
          <p className="text-xs text-destructive font-mono">{error}</p>
          <p className="text-xs text-muted-foreground mt-1">
            Dica: O proxy CORS pode estar indisponível. Tente novamente em alguns minutos.
          </p>
        </div>
      )}

      {fetched && balances.length > 0 && (
        <div className="space-y-2 animate-fade-in-up">
          <div className="grid grid-cols-4 gap-2 px-3 py-2 text-xs font-mono text-muted-foreground uppercase tracking-wider border-b border-border">
            <span>Ativo</span>
            <span className="text-right">Disponível</span>
            <span className="text-right">Bloqueado</span>
            <span className="text-right">Total</span>
          </div>
          {balances.map(b => (
            <div key={b.asset} className="grid grid-cols-4 gap-2 px-3 py-2 text-sm font-mono rounded-md hover:bg-secondary/30 transition-colors">
              <span className="text-neon-cyan font-medium">{b.asset}</span>
              <span className="text-right text-foreground">{parseFloat(b.free).toFixed(6)}</span>
              <span className="text-right text-muted-foreground">{parseFloat(b.locked).toFixed(6)}</span>
              <span className="text-right text-neon-green font-medium">{parseFloat(b.total).toFixed(6)}</span>
            </div>
          ))}
        </div>
      )}

      {fetched && balances.length === 0 && !error && (
        <div className="p-4 text-center text-sm text-muted-foreground animate-fade-in-up">
          Nenhum ativo com saldo encontrado na conta.
        </div>
      )}
    </div>
  );
}
