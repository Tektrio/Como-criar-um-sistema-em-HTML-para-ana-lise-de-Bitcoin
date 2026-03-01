import React, { createContext, useContext, ReactNode } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';

interface ApiKeys {
  openRouter: string;
  youtube: string;
  bingxKey: string;
  bingxSecret: string;
}

interface ApiKeysContextType {
  keys: ApiKeys;
  setKeys: (keys: ApiKeys) => void;
  hasOpenRouter: boolean;
  hasYouTube: boolean;
  hasBingX: boolean;
}

const ApiKeysContext = createContext<ApiKeysContextType | null>(null);

export function ApiKeysProvider({ children }: { children: ReactNode }) {
  const [keys, setKeys] = useLocalStorage<ApiKeys>('btc-analyzer-keys', {
    openRouter: '',
    youtube: '',
    bingxKey: '',
    bingxSecret: '',
  });

  const value: ApiKeysContextType = {
    keys,
    setKeys,
    hasOpenRouter: keys.openRouter.length > 0,
    hasYouTube: keys.youtube.length > 0,
    hasBingX: keys.bingxKey.length > 0 && keys.bingxSecret.length > 0,
  };

  return (
    <ApiKeysContext.Provider value={value}>
      {children}
    </ApiKeysContext.Provider>
  );
}

export function useApiKeys() {
  const context = useContext(ApiKeysContext);
  if (!context) throw new Error('useApiKeys must be used within ApiKeysProvider');
  return context;
}
