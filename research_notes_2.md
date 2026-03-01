# Notas de Pesquisa Adicionais

## OpenRouter Web Search (CRUCIAL)
- Qualquer modelo pode usar web search adicionando `:online` ao slug
- Exemplo: "openai/gpt-5.2:online" ou "openai/gpt-oss-20b:free:online"
- Plugin web search: plugins: [{ "id": "web" }]
- Suporta engines: native, exa, ou auto
- xAI models: habilita Web Search + X Search (Twitter/X!)
- Preço Exa: $4/1000 resultados (default 5 = $0.02/request)
- Customizável: max_results, search_prompt, engine
- Retorna annotations com url_citation (url, title, content)
- web_search_options: { search_context_size: "low"|"medium"|"high" }

## Twitter/X API - NÃO suporta CORS
- Twitter API não suporta CORS de forma alguma
- Solução: Usar OpenRouter com modelos xAI que incluem X Search!
- Alternativa: CORS proxy para acessar APIs de sentimento crypto

## CORS Proxies Disponíveis (2025)
- allorigins.win - gratuito, open source
- corsproxy.io - gratuito
- corsfix.com - gratuito com limites, premium disponível
- api.allorigins.win/get?url=URL_ENCODED

## Web Crypto API para HMAC SHA256
- Nativo do browser, sem bibliotecas externas
- window.crypto.subtle.importKey() + .sign()
- Suporta HMAC-SHA256 perfeitamente
- Usado para assinar requests da BingX API

## APIs de Sentimento Crypto
- Santiment: análise de sentimento social
- Augmento.ai: sentimento de redes sociais
- StockGeist: sentimento crypto API
- Messari: Sentiment API

## Arquitetura Proposta (Frontend-Only)
1. OpenRouter como "cérebro central" - análise via LLM
2. OpenRouter :online para busca web em tempo real
3. OpenRouter com xAI para buscar dados do X/Twitter
4. CoinGecko API (suporta CORS) para dados de mercado
5. YouTube Data API v3 (suporta CORS) para buscar vídeos
6. BingX API via CORS proxy para dados de conta
7. Web Crypto API para assinatura HMAC da BingX
8. LocalStorage para persistir configurações e chaves
