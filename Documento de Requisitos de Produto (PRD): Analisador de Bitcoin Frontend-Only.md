# Documento de Requisitos de Produto (PRD): Analisador de Bitcoin Frontend-Only

**Versão:** 1.0
**Data:** 27 de Fevereiro de 2026
**Autor:** Manus AI

## 1. Introdução e Visão Geral

Este documento descreve os requisitos para o **Analisador de Bitcoin Frontend-Only**, uma aplicação web inovadora que opera inteiramente em um único arquivo HTML, sem a necessidade de um servidor backend. A aplicação capacitará os usuários a realizar análises abrangentes sobre o Bitcoin, agregando e processando informações de diversas fontes, como artigos da web, vídeos do YouTube, redes sociais e dados de contas de exchange. O sistema utilizará o OpenRouter como seu principal motor de inteligência artificial para analisar dados e gerar insights, oferecendo uma visão consolidada e preditiva sobre o futuro do Bitcoin. A principal proposta de valor é fornecer uma ferramenta de análise poderosa, privada e autocontida, onde os dados do usuário e as chaves de API permanecem no lado do cliente, garantindo total privacidade e controle.

## 2. Objetivos e Metas

O objetivo principal do projeto é criar uma ferramenta de análise de Bitcoin totalmente funcional, sem backend, que consolide dados de múltiplas fontes para gerar insights acionáveis. As metas são divididas em fases para garantir um desenvolvimento iterativo e focado.

-   **Meta de Curto Prazo:** Desenvolver uma versão funcional (MVP) que integre a busca na web, análise de vídeos do YouTube e dados de mercado de criptomoedas, estabelecendo a arquitetura base do cliente.
-   **Meta de Médio Prazo:** Integrar a API da BingX para visualização de dados da conta do usuário (somente leitura) e expandir as capacidades de análise de redes sociais, aproveitando os modelos do OpenRouter com acesso ao X/Twitter.
-   **Meta de Longo Prazo:** Refinar os modelos de análise preditiva, explorar a possibilidade de adicionar mais integrações de exchanges e fontes de dados, e potencialmente adicionar visualizações de dados mais complexas.

## 3. Personas e Histórias de Usuário

### 3.1. Personas

-   **O Investidor Autodidata (Alex):** Alex é um indivíduo com conhecimento técnico moderado que gerencia ativamente seu próprio portfólio de criptomoedas. Ele busca uma ferramenta para centralizar sua pesquisa e obter uma vantagem analítica, mas preza pela privacidade e controle sobre seus dados e chaves de API. Ele não confia em plataformas de terceiros que exigem acesso à sua conta.
-   **A Entusiasta de Cripto (Bia):** Bia é uma usuária que acompanha de perto o mercado de criptomoedas e gosta de explorar novas tecnologias. Ela está interessada em testar as capacidades da IA na análise de mercado e não se importa em configurar chaves de API para usar uma ferramenta poderosa e inovadora.

### 3.2. Histórias de Usuário

-   **Como Alex,** eu quero poder colar vários links de artigos de notícias para que a ferramenta os analise e me dê um resumo do sentimento geral do mercado, para que eu possa tomar decisões de investimento mais rápidas.
-   **Como Bia,** eu quero pesquisar por 
"tendências do Bitcoin no YouTube" para ver o que os influenciadores estão dizendo e obter um resumo das principais opiniões, para me manter atualizada sobre o hype.
-   **Como Alex,** eu quero conectar minha conta da BingX (com permissão de apenas leitura) para ver meu saldo e posições diretamente na ferramenta, cruzando com as análises para decidir se devo rebalancear meu portfólio.
-   **Como Bia,** eu quero que a ferramenta analise tudo o que encontrou e me dê uma lista de "possibilidades futuras" para o Bitcoin, para que eu possa explorar diferentes cenários e aprender mais sobre a dinâmica do mercado.

## 4. Requisitos Funcionais Detalhados

A tabela a seguir detalha as funcionalidades da aplicação.

| ID | Funcionalidade | Descrição Detalhada | Prioridade |
|---|---|---|---|
| RF-01 | **Dashboard Principal** | A interface principal da aplicação, servindo como o centro de controle. Deve conter áreas de entrada para os diferentes módulos de análise e uma área de exibição para os resultados consolidados. | Alta |
| RF-02 | **Módulo de Análise de Links** | Uma área de texto onde o usuário pode colar uma ou mais URLs. Ao acionar a análise, a aplicação iterará sobre cada URL, passará o conteúdo para o OpenRouter (usando um modelo com capacidade de busca/leitura de links) e solicitará um resumo, análise de sentimento e extração de pontos-chave sobre o Bitcoin. | Alta |
| RF-03 | **Módulo de Análise do YouTube** | Um campo de entrada para um tópico de pesquisa. A aplicação usará a API de Dados do YouTube v3 para buscar os vídeos mais relevantes. Os metadados (títulos, descrições) dos principais resultados serão enviados ao OpenRouter para resumir as perspectivas e o sentimento geral da comunidade de criadores. | Alta |
| RF-04 | **Módulo de Pesquisa Web e Social** | Um campo de entrada para um tópico de pesquisa. A aplicação utilizará um modelo `:online` do OpenRouter, especificamente um modelo xAI se disponível, para realizar uma busca abrangente na web e no X/Twitter. O objetivo é encontrar as últimas notícias, discussões e análises sobre o Bitcoin. | Alta |
| RF-05 | **Geração de Possibilidades Futuras** | Após a conclusão de uma ou mais análises (links, YouTube, web), o sistema agregará todos os resumos e insights gerados. Este compilado de informações será então enviado em uma nova solicitação ao OpenRouter com um prompt para gerar uma lista de cenários e possibilidades futuras para o Bitcoin, com base nos dados analisados. | Alta |
| RF-06 | **Integração com BingX (Read-Only)** | O usuário poderá inserir sua chave de API e segredo da BingX. A aplicação usará essas credenciais para fazer chamadas autenticadas aos endpoints da API da BingX para buscar o saldo da conta, posições abertas e histórico de transações. Todas as chamadas serão roteadas através de um proxy CORS para contornar as restrições do navegador. | Média |
| RF-07 | **Gerenciamento de Chaves de API** | Uma seção de configurações persistente onde o usuário pode inserir, visualizar e atualizar suas chaves de API (OpenRouter, YouTube, BingX). As chaves serão salvas no `localStorage` do navegador para conveniência. | Alta |

## 5. Requisitos Não-Funcionais

| ID | Requisito | Descrição Detalhada |
|---|---|---|
| RNF-01 | **Segurança** | As chaves de API e outros dados sensíveis devem ser armazenados exclusivamente no `localStorage` do navegador do cliente e nunca devem ser transmitidas para qualquer servidor, exceto para as APIs de destino. A aplicação deve exibir um aviso claro e persistente sobre os riscos de usar chaves de API em um ambiente de frontend e recomendar o uso de chaves com escopo restrito (somente leitura). |
| RNF-02 | **Desempenho** | A aplicação deve ser responsiva e não bloquear a interface do usuário durante as chamadas de API. Todas as operações de longa duração devem ser executadas de forma assíncrona, utilizando `async/await` em JavaScript, com indicadores de carregamento visíveis para fornecer feedback ao usuário. |
| RNF-03 | **Privacidade** | A aplicação não deve coletar, rastrear ou armazenar nenhuma informação do usuário. Toda a operação é realizada no lado do cliente, e nenhum dado de análise ou chave de API é enviado a um servidor central. |
| RNF-04 | **Compatibilidade** | A aplicação deve ser totalmente funcional nas versões mais recentes dos navegadores modernos que suportam a Web Crypto API, incluindo Google Chrome, Mozilla Firefox, Apple Safari e Microsoft Edge. |
| RNF-05 | **Operação sem Backend** | A aplicação deve consistir em um único arquivo `index.html`, que pode conter CSS e JavaScript incorporados ou vinculados a partir de arquivos locais. A lógica de negócios, chamadas de API e manipulação de dados devem ser todas gerenciadas pelo JavaScript no lado do cliente. |

## 6. Arquitetura Técnica e Fluxo de Dados

A aplicação será construída com HTML5, CSS3 e JavaScript puro (ES6+), evitando o uso de frameworks complexos para manter a simplicidade, portabilidade e transparência do código.

> A escolha por uma arquitetura sem backend é um desafio deliberado para maximizar a privacidade e o controle do usuário. Isso nos força a encontrar soluções criativas para problemas comuns de desenvolvimento web, como CORS e autenticação segura no lado do cliente.

O fluxo de dados geral pode ser resumido da seguinte forma:

1.  **Entrada do Usuário:** O usuário insere dados (URLs, termos de pesquisa, chaves de API) na interface HTML.
2.  **Lógica do Cliente (JavaScript):** O JavaScript captura a entrada e prepara as chamadas de API apropriadas.
3.  **Chamadas de API:**
    *   **OpenRouter, YouTube, CoinGecko:** Chamadas `fetch` diretas são feitas para essas APIs, pois elas suportam CORS. A chave de API é adicionada aos cabeçalhos da solicitação.
    *   **BingX:** A solicitação é primeiro assinada usando a Web Crypto API para gerar uma assinatura HMAC-SHA256. Em seguida, a URL do endpoint da BingX é codificada e anexada a um URL de proxy CORS (por exemplo, `https://api.allorigins.win/get?url=...`). Uma chamada `fetch` é feita para o proxy.
4.  **Processamento de Resposta:** O JavaScript recebe a resposta da API. No caso do proxy CORS, a resposta JSON do proxy é analisada para extrair o conteúdo real da resposta da BingX.
5.  **Análise de IA:** Os dados brutos coletados são enviados ao OpenRouter para análise, resumo e geração de insights.
6.  **Exibição:** Os resultados finais são formatados e exibidos dinamicamente no DOM da página HTML.

### Desafios Técnicos e Soluções

| Desafio | Solução Proposta |
|---|---|
| **CORS na API da BingX** | Utilização de um serviço de proxy CORS público e gratuito, como o `allorigins.win` [4]. A aplicação deve ser projetada para permitir a fácil substituição do URL do proxy. |
| **Autenticação HMAC da BingX** | Geração da assinatura HMAC-SHA256 no lado do cliente usando a Web Crypto API (`window.crypto.subtle`), um padrão de navegador seguro e nativo [5]. |
| **Segurança das Chaves de API** | Armazenamento no `localStorage` do navegador, combinado com avisos claros ao usuário sobre os riscos e a recomendação de usar chaves com permissões mínimas. |
| **Análise de Conteúdo Web** | Utilização do plugin de busca web do OpenRouter, que permite que qualquer modelo acesse e analise conteúdo da internet em tempo real, eliminando a necessidade de scraping no lado do cliente [1]. |

## 7. Riscos e Mitigação

| Risco | Probabilidade | Impacto | Plano de Mitigação |
|---|---|---|---|
| **Exposição de Chaves de API** | Alta | Alto | Exibir um aviso proeminente e uma seção de segurança na UI. Recomendar a criação de chaves de API com permissões restritas (somente leitura para a BingX). Enfatizar que a aplicação é para uso local/pessoal e não deve ser hospedada publicamente. |
| **Indisponibilidade do Proxy CORS** | Média | Alto | O proxy CORS é um ponto único de falha para a funcionalidade da BingX. O PRD deve listar proxies alternativos, e a aplicação pode ser projetada para permitir que o usuário troque o endpoint do proxy em uma seção de configurações avançadas. |
| **Mudanças nas APIs de Terceiros** | Média | Médio | As APIs podem mudar, quebrando a funcionalidade. O código deve ser modular, com funções de conector de API separadas para cada serviço, facilitando a atualização quando ocorrerem alterações. |
| **Limitações de Rate Limiting** | Alta | Baixo | As APIs gratuitas têm limites de taxa. A aplicação deve capturar erros de `429 Too Many Requests` e lidar com eles de forma elegante, informando o usuário para tentar novamente mais tarde e exibindo os limites conhecidos na UI. |

## 8. Roadmap Futuro

-   **Visualização de Dados:** Integrar uma biblioteca de gráficos leve (por exemplo, Chart.js) para visualizar dados históricos de preços e análises de sentimento.
-   **Mais Exchanges:** Adicionar suporte para outras exchanges populares, investigando suas políticas de API e CORS.
-   **Análise de Transcrições do YouTube:** Investigar o uso de APIs de terceiros ou soluções baseadas em WebAssembly para buscar transcrições de vídeos do YouTube, permitindo uma análise de conteúdo muito mais profunda.
-   **Notificações:** Explorar o uso da API de Notificações do navegador para alertar os usuários sobre mudanças significativas de sentimento ou preço, se a aplicação for mantida aberta em segundo plano.

## 9. Referências

[1] OpenRouter. (2026). *Web Search Plugin Documentation*. Acessado em 27 de Fevereiro de 2026, de https://openrouter.ai/docs/guides/features/plugins/web-search
[2] CoinGecko. (2026). *CoinGecko API Documentation*. Acessado em 27 de Fevereiro de 2026, de https://www.coingecko.com/en/api
[3] Google. (2026). *YouTube Data API v3 Documentation*. Acessado em 27 de Fevereiro de 2026, de https://developers.google.com/youtube/v3/docs
[4] allOrigins. (2026). *Free and open source CORS proxy*. Acessado em 27 de Fevereiro de 2026, de https://allorigins.win/
[5] MDN Web Docs. (2026). *Web Crypto API*. Acessado em 27 de Fevereiro de 2026, de https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API
