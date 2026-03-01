# Pesquisa: Transcrição de Vídeos YouTube no Frontend

## Problema
- Pacotes como `youtube-caption-extractor` requerem server-side por CORS
- YouTube não permite fetch direto de legendas do frontend
- Precisamos de uma solução 100% frontend sem backend

## Solução Escolhida: Abordagem Híbrida
1. **Para transcrição**: Usar OpenRouter com modelo :online para "ler" o conteúdo do vídeo
   - O modelo com web search pode acessar a página do YouTube e extrair informações
   - Podemos pedir para o modelo analisar o conteúdo do vídeo baseado em título, descrição e legendas disponíveis
   
2. **Para listar vídeos do canal**: Usar YouTube Data API v3 (já temos)
   - Endpoint: channels?part=contentDetails para obter playlist de uploads
   - Endpoint: playlistItems para listar vídeos do canal
   - Endpoint: videos?part=snippet para detalhes

3. **Para transcrição real**: Usar CORS proxy + scraping da página de legendas
   - YouTube expõe legendas em formato XML via URL especial
   - Podemos extrair via: `https://www.youtube.com/api/timedtext?v=VIDEO_ID&lang=pt`
   - Ou usar innertube API que é pública

4. **Abordagem final**: Combinar YouTube Data API para listar + OpenRouter :online para analisar conteúdo completo dos vídeos
