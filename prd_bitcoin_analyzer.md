# Documento de Requisitos de Produto (PRD): Analisador de Bitcoin Frontend-Only

**Versão:** 1.0  
**Data:** 27 de Fevereiro de 2026  
**Autor:** Manus AI

## 1. Introdução e Visão Geral

Este documento descreve os requisitos para o **Analisador de Bitcoin Frontend-Only**, uma aplicação web inovadora que opera inteiramente em um único arquivo HTML, sem a necessidade de um servidor backend. A aplicação capacitará os usuários a realizar análises abrangentes sobre o Bitcoin, agregando e processando informações de diversas fontes, como artigos da web, vídeos do YouTube, redes sociais e dados de contas de exchange. O sistema utilizará o OpenRouter como seu principal motor de inteligência artificial para analisar dados e gerar insights, oferecendo uma visão consolidada e preditiva sobre o futuro do Bitcoin. A principal proposta de valor é fornecer uma ferramenta de análise poderosa, privada e autocontida, onde os dados do usuário e as chaves de API permanecem no lado do cliente.

## 2. Objetivos e Metas

- **Objetivo Principal:** Criar uma ferramenta de análise de Bitcoin totalmente funcional, sem backend, que consolide dados de múltiplas fontes para gerar insights acionáveis.
- **Meta de Curto Prazo:** Desenvolver uma versão funcional que integre a busca na web, análise de vídeos do YouTube e dados de mercado de criptomoedas.
- **Meta de Médio Prazo:** Integrar a API da BingX para visualização de dados da conta do usuário e expandir as capacidades de análise de redes sociais.
- **Meta de Longo Prazo:** Refinar os modelos de análise preditiva e explorar a possibilidade de adicionar mais integrações de exchanges e fontes de dados.

## 3. Personas de Usuário

- **O Investidor Autodidata:** Um indivíduo com conhecimento técnico moderado que gerencia ativamente seu próprio portfólio de criptomoedas. Ele busca uma ferramenta para centralizar sua pesquisa e obter uma vantagem analítica, mas preza pela privacidade e controle sobre seus dados e chaves de API.
- **O Entusiasta de Cripto:** Um usuário que acompanha de perto o mercado de criptomoedas e gosta de explorar novas tecnologias. Ele está interessado em testar as capacidades da IA na análise de mercado e não se importa em configurar chaves de API para usar uma ferramenta poderosa.

## 4. Requisitos Funcionais

| ID | Funcionalidade | Descrição Detalhada | Prioridade |
|---|---|---|---|
| RF-01 | **Dashboard Principal** | A interface principal da aplicação, onde o usuário pode iniciar análises e visualizar os resultados consolidados. | Alta |
| RF-02 | **Módulo de Análise de Links** | O usuário pode inserir múltiplos URLs (links de notícias, artigos, análises). O sistema usará o OpenRouter para visitar, ler e resumir o conteúdo, extraindo o sentimento e os pontos-chave sobre o Bitcoin. | Alta |
| RF-03 | **Módulo de Análise do YouTube** | O usuário pode inserir um tópico de pesquisa. O sistema usará a API do YouTube para encontrar vídeos relevantes, extrair metadados (títulos, descrições) e, em seguida, usar o OpenRouter para analisar essas informações e resumir as perspectivas apresentadas. | Alta |
| RF-04 | **Módulo de Pesquisa Web e Social** | O usuário pode inserir um tópico. O sistema usará o OpenRouter com seu plugin de busca na web (e busca no X/Twitter via modelos xAI) para encontrar as últimas notícias, discussões em redes sociais e análises sobre o Bitcoin. | Alta |
| RF-05 | **Geração de Possibilidades Futuras** | Com base em todas as informações coletadas (links, vídeos, web, social), o sistema solicitará ao OpenRouter que gere uma lista de cenários e possibilidades futuras para o Bitcoin, com base nos dados analisados. | Alta |
| RF-06 | **Integração com BingX (Read-Only)** | O usuário pode inserir sua chave de API e segredo da BingX. O sistema buscará e exibirá o saldo da conta, posições abertas e histórico de transações. As chamadas para a API serão roteadas através de um proxy CORS. | Média |
| RF-07 | **Gerenciamento de Chaves de API** | Uma seção de configurações onde o usuário pode inserir e salvar suas chaves de API (OpenRouter, YouTube, BingX) no `localStorage` do navegador. | Alta |

## 5. Requisitos Não-Funcionais

| ID | Requisito | Descrição Detalhada |
|---|---|---|
| RNF-01 | **Segurança** | As chaves de API e outros dados sensíveis devem ser armazenados exclusivamente no `localStorage` do navegador do cliente e nunca devem ser transmitidas para qualquer servidor, exceto para as APIs de destino. A aplicação deve exibir um aviso claro sobre os riscos de usar chaves de API em um ambiente de frontend. |
| RNF-02 | **Desempenho** | A aplicação deve ser responsiva e não bloquear a interface do usuário durante as chamadas de API. As operações de longa duração devem ser executadas de forma assíncrona com indicadores de carregamento visíveis. |
| RNF-03 | **Privacidade** | A aplicação não deve coletar ou armazenar nenhuma informação do usuário. Toda a operação é realizada no lado do cliente. |
| RNF-04 | **Compatibilidade** | A aplicação deve ser compatível com as versões mais recentes dos navegadores modernos (Chrome, Firefox, Safari, Edge). |
| RNF-05 | **Operação sem Backend** | A aplicação deve consistir em um único arquivo HTML com JavaScript e CSS incorporados ou vinculados, sem depender de um servidor de aplicação para sua lógica de negócios. |

## 6. Arquitetura Técnica e Desafios

A aplicação será construída com HTML, CSS e JavaScript puro (ES6+), sem frameworks para maximizar a simplicidade e a portabilidade.

- **Inteligência Artificial:** A API do **OpenRouter** será o núcleo, realizando a análise de texto, resumo e busca na web. A capacidade de usar modelos com acesso à internet (`:online`) é fundamental para este projeto [1].
- **Dados de Mercado:** A API do **CoinGecko** será usada para obter dados de preços e mercado, pois oferece um plano gratuito generoso e suporta CORS [2].
- **Análise de Vídeos:** A **API de Dados do YouTube v3** será usada para pesquisar vídeos. A análise se concentrará nos metadados disponíveis [3].
- **Integração com Exchange (BingX):** Este é o maior desafio técnico.
    1.  **CORS:** A API da BingX não suporta CORS. Todas as solicitações da API da BingX serão roteadas através de um serviço de proxy CORS público e gratuito, como o `allorigins.win` [4]. O formato da URL será `https://api.allorigins.win/get?url=ENCODED_BINGX_URL`.
    2.  **Autenticação:** A API da BingX requer uma assinatura HMAC-SHA256. Isso será gerado no lado do cliente usando a **Web Crypto API** (`window.crypto.subtle`), que é um padrão de navegador seguro e não requer bibliotecas externas [5].
- **Segurança de Chaves:** As chaves de API serão armazenadas no `localStorage`. Os usuários serão explicitamente avisados de que esta aplicação é para uso pessoal e não deve ser hospedada em um domínio público.

## 7. Riscos e Mitigação

| Risco | Probabilidade | Impacto | Plano de Mitigação |
|---|---|---|---|
| **Exposição de Chaves de API** | Alta | Alto | Exibir um aviso proeminente ao usuário sobre os riscos. Recomendar a criação de chaves de API com permissões restritas (somente leitura para a BingX). Enfatizar que a aplicação é para uso local/pessoal. |
| **Indisponibilidade do Proxy CORS** | Média | Alto | O proxy CORS é um ponto único de falha para a funcionalidade da BingX. O PRD deve listar proxies alternativos e a aplicação pode ser projetada para permitir que o usuário troque o endpoint do proxy. |
| **Mudanças nas APIs de Terceiros** | Média | Médio | As APIs podem mudar, quebrando a funcionalidade. O código deve ser modular para facilitar a atualização dos conectores de API. |
| **Limitações de Rate Limiting** | Alta | Baixo | As APIs gratuitas têm limites de taxa. A aplicação deve lidar com erros de rate limiting de forma elegante, informando o usuário para tentar novamente mais tarde. |

## 8. Referências

[1] OpenRouter. (2026). *Web Search Plugin Documentation*. Acessado em 27 de Fevereiro de 2026, de https://openrouter.ai/docs/guides/features/plugins/web-search
[2] CoinGecko. (2026). *CoinGecko API Documentation*. Acessado em 27 de Fevereiro de 2026, de https://www.coingecko.com/en/api
[3] Google. (2026). *YouTube Data API v3 Documentation*. Acessado em 27 de Fevereiro de 2026, de https://developers.google.com/youtube/v3/docs
[4] allOrigins. (2026). *Free and open source CORS proxy*. Acessado em 27 de Fevereiro de 2026, de https://allorigins.win/
[5] MDN Web Docs. (2026). *Web Crypto API*. Acessado em 27 de Fevereiro de 2026, de https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API
