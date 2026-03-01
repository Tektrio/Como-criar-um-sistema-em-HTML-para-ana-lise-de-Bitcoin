# Notas de Pesquisa - APIs e Integrações

## OpenRouter API
- Endpoint: https://openrouter.ai/api/v1/chat/completions
- Autenticação: Bearer token (API Key)
- Compatível com OpenAI SDK
- Suporta 500+ modelos de 60+ provedores
- Suporta streaming
- Headers opcionais: HTTP-Referer, X-OpenRouter-Title
- Pode ser chamado via fetch() diretamente do browser (suporta CORS)
- Modelos disponíveis: GPT-4, Claude, Gemini, Llama, etc.

## BingX API
- Docs: https://bingx-api.github.io/docs/
- Seções: Swap, Spot, Coin-M Futures, Account and Wallet, Copy Trade
- Autenticação: HMAC SHA256 signature com API Key + Secret Key
- Endpoints: Market data (público), Account/Trading (autenticado)
- PROBLEMA CORS: BingX provavelmente NÃO suporta CORS para chamadas diretas do browser
- Solução: Usar CORS proxy (como cors-anywhere, allorigins) ou proxy próprio
- Alternativa: Web Crypto API do browser para gerar HMAC SHA256
- Endpoint saldo: /openApi/spot/v1/account/balance (depreciado para total)
- Rate limits atualizados em 2025-10-16

## YouTube Data API v3
- Endpoint search: GET https://www.googleapis.com/youtube/v3/search
- Parâmetros: q, part=snippet, type=video, key=API_KEY
- Suporta CORS para chamadas do browser
- Precisa de API Key do Google Cloud Console
- Transcrições: Não disponível diretamente via API oficial
- Alternativa para transcrições: APIs de terceiros ou scraping

## APIs de Dados de Criptomoedas (Gratuitas)
- CoinGecko API: Gratuita, 500 calls/min, suporta CORS
  - /api/v3/simple/price, /api/v3/coins/bitcoin/market_chart
- CoinMarketCap API: Gratuita com limites
- FreeCryptoAPI: Gratuita
- CoinDesk API: Dados de preço BTC
- TAAPI.IO: Indicadores técnicos

## Desafios Técnicos para Frontend-Only
1. CORS: BingX e algumas APIs não suportam CORS
2. Segurança: API keys expostas no código HTML
3. HMAC SHA256: Pode ser feito com Web Crypto API
4. Transcrições YouTube: Difícil sem backend
5. Web scraping: Impossível diretamente do browser (CORS)

## Soluções Propostas
1. CORS Proxy: Usar serviço de proxy CORS público ou configurável
2. OpenRouter como "cérebro": Enviar dados coletados para análise via LLM
3. Web Crypto API: Para assinatura HMAC da BingX
4. YouTube oEmbed + iframe: Para exibir vídeos
5. APIs públicas de crypto: CoinGecko para dados de mercado
6. Busca web via OpenRouter: Usar modelos com acesso à web
