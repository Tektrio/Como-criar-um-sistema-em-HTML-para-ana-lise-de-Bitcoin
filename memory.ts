// Memory System - IndexedDB + localStorage para persistência
// Criado por Luiz Lopes
// ============================================================

const DB_NAME = 'BitcoinAnalyzerPro';
const DB_VERSION = 2;

export interface AnalysisRecord {
  id: string;
  type: 'links' | 'youtube' | 'channel' | 'web' | 'predictions' | 'chat' | 'bingx';
  title: string;
  content: string;
  inputData?: string;
  tags: string[];
  createdAt: number;
  favorite: boolean;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  category: 'analysis' | 'trading' | 'research' | 'custom';
  icon: string;
  enabled: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Bookmark {
  id: string;
  url: string;
  title: string;
  description: string;
  category: 'news' | 'analysis' | 'youtube' | 'tool' | 'social' | 'exchange' | 'other';
  rating: number;
  addedAt: number;
}

export interface AppSettings {
  defaultModel: string;
  language: string;
  autoSave: boolean;
  maxHistory: number;
  theme: string;
}

function openDB(): Promise<IDBDatabase> {