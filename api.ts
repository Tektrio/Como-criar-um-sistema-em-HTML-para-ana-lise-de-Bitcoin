// Design: Terminal Financeiro Cyberpunk
// API Services - Todas as integrações frontend-only
// ============================================================

// --- OPENROUTER ---
export interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenRouterResponse {
  choices: Array<{
    message: {
      role: string;
      content: string;
      annotations?: Array<{
        type: string;
        url_citation?: {
          url: string;
          title: string;
          content?: string;
        };
      }>;
    };
  }>;
}

export async function callOpenRouter(
  apiKey: string,
  messages: OpenRouterMessage[],
  options?: {
    model?: string;
    online?: boolean;
    stream?: boolean;
    onChunk?: (chunk: string) => void;
  }
): Promise<string> {
  const model = options?.model || 'google/gemini-2.0-flash-001';
  const modelSlug = options?.online ? `${model}:online` : model;

  const body: Record<string, unknown> = {
    model: modelSlug,
    messages,
    stream: options?.stream ?? true,
  };

  if (options?.online) {
    body.plugins = [{ id: 'web', max_results: 10 }];
  }

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.origin,
      'X-OpenRouter-Title': 'Bitcoin Analyzer',
    },
    body: JSON.stringify(body),