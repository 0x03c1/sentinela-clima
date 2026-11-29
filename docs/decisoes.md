# Sentinela Clima: decisões de projeto

Como o site funciona por dentro, por que foi feito assim e o que não pode regredir. Textos da interface e dos commits em português do Brasil, sem travessão (usar vírgulas, parênteses ou dois-pontos).

## O que é

Aplicação web estática em um único `public/index.html` (HTML, CSS e JS inline, sem build). Bibliotecas por CDN: Chart.js 4.4.1 e Leaflet 1.9.4 (jsDelivr), fontes Red Hat Display e Red Hat Text (Google Fonts). Todas as APIs são chamadas direto do navegador (CORS liberado), sem servidor e sem chave.

## Abas e fontes

- **Amanhã**: Open-Meteo Ensemble API (`ecmwf_ifs025`, `gfs025`, `icon_seamless`; ~120 membros). Probabilidade = fração de membros acima do limiar (chuva ≥ 1/30/50 mm, rajada ≥ 60 km/h, tempestade = CAPE ≥ 1500 J/kg com chuva ≥ 5 mm, calor = Tmax ≥ P95 da época). Fallback sem `cape` e depois só ICON. Forecast API para 7 dias e 72 h. Climatologia de amanhã: janela de ±7 dias, 1991 a 2020.
- **El Niño e clima local**: Archive API com `models=era5` (série homogênea) desde 1950: `precipitation_sum` e `temperature_2m_mean`; `temperature_2m_max` só 1991 a 2020 (para o P95 de calor). ONI da NOAA CPC embutido em `ONI_RAW` (até ASO 2026 = +2,46, El Niño muito forte); a página tenta baixar `oni.ascii.txt` ao abrir (geralmente bloqueado por CORS) e aceita colagem manual na aba Fontes e método. Fases pela regra NOAA (5 trimestres consecutivos além de ±0,5). Índice interno de mês: `ano*12 + mês(0..11)`; ONI indexado pelo mês central do trimestre. Análises: correlação por estação com defasagem, composição por fase (El Niño forte ≥ 1,5), anos análogos (pico de set a fev ≥ limiar e fase ativa em setembro), acumulado set a ago, extremos diários.
- **Comparar regiões**: ERA5 só chuva, desde 1979, uma cidade a cada 15 s, cache mensal em localStorage (`sent:rg1:*`, guarda também a célula da grade). Lista padrão inclui Petrolândia e Tacaratu; campo de busca adiciona qualquer cidade sem trocar o local principal (`cityPicker`). Padrão: ONI 3 meses antes e a estação para a qual o ONI atual aponta (`rgTarget`), com quadro de perspectiva; colunas de El Niño forte e La Niña mostram média e "x de n anos abaixo do normal". Avisa quando duas cidades dividem a célula de chuva do ERA5.
- **Clima por ano**: ERA5 diário desde 1991 (chuva, Tméd, Tmáx, Tmín; ~370 chamadas ponderadas por cidade), uma cidade nova por minuto, até 8 cidades, cache mensal só com agregados mensais (`sent:hy1:*`, lista em `sent:hylist`). Anos digitados ("2000, 2005, 2016-2021"), valor absoluto ou diferença para a normal 1991 a 2020; ano parcial usa só meses completos contra a normal dos mesmos meses. Fases do ENOS por ano em trechos de meses (`hyPhase`).
- **Terremotos**: USGS FDSN `count` desde 1973 para M ≥ 4,5/5/6/7 no raio, Poisson `1 − e^(−λt)`; eventos de 12 meses; feed global M4.5 da semana.
- **Rios e cheias**: Open-Meteo Flood API (GloFAS), 30 dias passados + 60 de previsão; histórico desde 1997 (a Open-Meteo não tem GloFAS antes disso) para P50, P95 e cheias de 2, 5 e 10 anos (quantis das máximas anuais).

- **Saúde**: coluna "Saúde" nos próximos dias e quadro "Saúde amanhã" (`healthDay`, `renderHealth`). Calor = maior entre o índice de calor da NOAA/NWS (temperatura e umidade de cada hora) e a temperatura do ar; níveis 27/32/41/54 °C. UV pela OMS (8 a 10 sobe um nível, 11+ dois; abaixo de 8 só orienta). Umidade mínima pelos níveis do INMET e da Defesa Civil (30/20/12%). Frio pela mínima (10/5/0 °C). Orientações do Ministério da Saúde e da OMS, com SAMU 192, Bombeiros 193, Defesa Civil 199 e aviso de que não substitui atendimento médico.

## Fontes e redundância

- Previsão (`fetchForecast`): Open-Meteo → MET Norway (`locationforecast/2.0/complete`, global, CORS liberado, sem rajada nem chance de chuva nos trópicos, passos de 6 h depois de ~60 h, fuso estimado por `round(lon/15)`) → CPTEC/INPE via BrasilAPI (só Brasil, diário, 6 dias, cidade por nome e UF; UV 0 é tratado como ausente). Todas viram o mesmo formato (`daily.cond`, `hourly` ou null, `src`, `failed`).
- Ensemble: só a Open-Meteo tem; sem ela, os cartões de amanhã mostram a previsão determinística da fonte reserva.
- Histórico (`archive`): Open-Meteo ERA5 → NASA POWER (desde 1981, ~50 km, sem correção de altitude, −999 = ausente). Vale para El Niño, P95 de calor, regiões e Clima por ano; `src` vai para os caches e aparece na interface.
- Busca (`geocode`): Open-Meteo → Photon (komoot), priorizando resultados perto do local atual.
- Sem reserva: GloFAS (rios) e USGS (sismos).
- Contadores Star e Fork no topo (`.ghbar`, `#ghStar`, `#ghFork`): API do GitHub (60 consultas por hora por IP sem login; IPs de operadoras de celular são compartilhados e esgotam fácil) → shields.io (`img.shields.io/github/stars|forks/...json`, CORS liberado, cache de 30 min, valores como "1.2k"). Cache de 1 h em `sent:gh`; números só aparecem depois de carregar (sem números se as duas falharem). No celular só ícone e número, para caber ao lado do título.
- **Alertas oficiais** (`officialAlerts`, `renderAlerts`; aviso no topo `#alertBadge`, quadro `#alertas` na aba Amanhã, menção no quadro de saúde): INMET `apiprevmet3.inmet.gov.br/avisos/ativos` (Brasil; `hoje` e `futuro`; municípios por código IBGE em `geocodes`, área em `poligono`; severidade Perigo Potencial/Perigo/Grande Perigo) e APAC `api.apac.pe.gov.br/api.php/alertas` (PE; lista com histórico, vale `data_validade_aviso` no futuro; `regioes_afetadas` = mesorregiões, a APAC separa Mata Norte e Mata Sul; nível AMARELO/LARANJA/VERMELHO; texto do `corpo_html` lido com DOMParser e sempre escapado). Município pelo IBGE (`servicodados.ibge.gov.br`, `view=nivelado`, cache por UF em `sent:ibge:UF`); ponto clicado no mapa usa endereço reverso do Photon (`radius=20`) e, se não achar, o polígono do INMET. Horários em UTC−3. Cache de 10 min em memória. Se uma fonte falhar, o quadro avisa que pode haver alertas faltando.
- O INMET recusa conexões de curl e Node (reset de TLS), mas responde ao Chrome e libera CORS: testar só com navegador (Playwright com `channel: 'chrome'`).

## Decisões e cuidados

- Cota gratuita da Open-Meteo pesa por dias × variáveis (≈ variáveis/10 × dias/14 chamadas). Por isso: 2 variáveis desde 1950 no local principal, Tmax só no período de referência, comparação com 1 variável desde 1979 e pausa entre cidades. Erro 429 vira `LimitErr` com `kind` (`minute`, `hour`, `day`, lido do `reason` da API); só o limite por minuto espera 65 s e tenta de novo, os outros avisam e param.
- `getJSON` usa `Promise.race` para o tempo limite, sem `AbortController`: alguns visualizadores repassam o `fetch` via `postMessage` e não clonam `AbortSignal` (bug já corrigido; não reintroduzir).
- Terremotos não têm previsão de data e hora; a interface só mostra probabilidade de longo prazo e diz isso.
- Testado com APIs simuladas no Playwright (dados sintéticos; recuperou r ≈ −0,66) e validado com dados reais em 25/11/2026 (Recife, Petrolândia, Porto Alegre, Manaus, Fortaleza, Petrolina): Porto Alegre r ≈ +0,58 em set a nov, Petrolândia ≈ −0,4 em ago a nov, Manaus −0,65 em dez a fev, Fortaleza −0,40 em mar a mai. ONI embutido idêntico ao `oni.ascii.txt` da NOAA.
- UX (revisão de usabilidade de 25/11/2026), não regredir:
  - Topo: no celular, `.now` vem antes do mapa; `#resumo` dá a resposta em uma frase (amanhã, alerta oficial, o que fazer), montado em `renderResumo()`. Mapa no celular sem arrastar (`dragging:!L.Browser.mobile`) e toque abre popup "Ver o tempo neste ponto" em vez de trocar a cidade. Índice do El Niño (`#oniBadge`) fica na aba El Niño.
  - Aba Previsão (antes "Amanhã") na ordem: alertas oficiais, Saúde, próximos dias, chances, 72 h, `<details>` "Detalhes técnicos da previsão" (histograma, normal da época, centros de previsão).
  - Alerta oficial manda no risco correspondente (`officialFor` dentro de `healthDay`); alertas agrupados por risco (`alertGroups`, `riskOf`) com nível único `LV_LABEL` (Amarelo/Laranja/Vermelho); no topo, sem alerta aparece o indicador "Saúde amanhã", com alerta só o aviso.
  - Linguagem para leigos: "simulações" em vez de ensemble/membros, "1 em cada 20 dias" em vez de percentil 95, "trovoada forte" em vez de CAPE. Abas curtas (Previsão, El Niño, Regiões, Por ano, Terremotos, Rios, Fontes) com pista de rolagem (`.tabs.more`).
  - Troca de aba pelo usuário (`openTab(t,true)`) leva ao início do painel e desliga `overflow-anchor` no painel por 5 s (sem isso o Chrome empurra a página para o meio quando os dados chegam).
  - `[hidden]{display:none!important}` é necessário: `.alertbadge{display:block}` anulava o `hidden` e deixava uma faixa vazia.
- Petrolândia e Tacaratu caem na mesma célula do ERA5 (−9,00; −38,25): chuva idêntica, temperatura diferente pela correção de altitude da Open-Meteo (302 m e 536 m). ERA5-Land (0,1°) separaria, mas a Open-Meteo não devolve chuva nesse modelo.
- Testes de 25/11/2026 esgotaram o limite por hora da Open-Meteo para o IP local: a NASA POWER assumiu o histórico sozinha (P95 de Petrolândia 38,4 °C contra 38,2 °C no ERA5). Para testar sem gastar cota, interceptar as APIs no Playwright.
- Ensemble: as chaves da API vêm com sufixos `_ecmwf_ifs025_ensemble`, `_ncep_gefs025` e `_icon_seamless_eps`; o modelo de cada membro é identificado por `/ecmwf/`, `/gefs|gfs/`, senão ICON.
- Rios: se a célula do local tem vazão < 10 m³/s, `riverCell` consulta uma grade 5 × 5 (passo 0,05°) numa só chamada e usa a célula mais caudalosa (marcador azul). Sem isso, Petrolândia e Porto Alegre davam vazão ~0.

- UI/UX auditada com o checklist do ui-ux-pro-max (github.com/nextlevelbuilder/ui-ux-pro-max-skill) em 25/11/2026. Mantida a identidade (azul-noite, Red Hat, escala de risco); a sugestão genérica de Fira e paleta clara foi descartada. Não regredir: abas no padrão ARIA (`aria-controls`, `tabpanel`, tabindex móvel, setas/Home/End), `.st` com `role="status"`, `status(id,msg,err,retry)` com botão "Tentar de novo", `stackLabels()` após preencher tabelas `.stack`, `mk()` põe `role="img"` e `aria-label` nos gráficos, alvos de 44 px em `pointer: coarse`, link "Pular para o conteúdo".
- Calor extremo: enquanto o P95 de Tmax carrega, o cartão mostra "calculando" sem nível de risco; o limiar fixo de 35 °C só entra se o P95 falhar (`S.txFail`). Antes aparecia "99%, risco muito alto" por alguns segundos em Petrolândia.
- URL compartilhável: `?local=&lat=&lon=&uf=` define a cidade (tem prioridade sobre o localStorage) e o hash define a aba.

## Publicação

- GitHub: `0x03c1/sentinela-clima`, público, licença MIT.
- Netlify: https://sentinela-clima.netlify.app. Publica só `public/`, sem build. Deploy contínuo em modo manual: chave de deploy somente leitura no repositório e webhook do GitHub para o Netlify (push em `main` publica; PRs geram prévias). Não precisa do app do Netlify no GitHub.
- Prévia de link por cidade (Edge Functions em `netlify/edge-functions/`, código comum em `netlify/lib/tempo.ts`): `og-cidade.ts` (rota `/`) só age quando há `lat`/`lon` válidos E o User-Agent é de robô de prévia (`BOTS`: WhatsApp, Facebook, X, Telegram, LinkedIn etc.) ou há `?og=1` para teste; troca título, descrição, `og:url`, canonical e `og:image` pelos da cidade (temperatura atual e amanhã, Open-Meteo com MET Norway de reserva). Visitantes e links sem cidade recebem a página intacta. `og-imagem.tsx` (rota `/og/cidade.png`) desenha o cartão 1200x630 com `og_edge` (Satori + resvg) e fontes Red Hat em TTF do Google Fonts; URL da imagem muda a cada hora (`h=`) porque as redes guardam imagens por URL; em erro, redireciona para `/og.jpg`. Testar com rascunho: `npx netlify-cli deploy --dir public` (sem `--prod`) e `curl -A "WhatsApp/2.24"`.
- Versões: `CHANGELOG.md` (SemVer) e releases no GitHub com tag anotada `vX.Y.Z`. Para lançar: atualizar o CHANGELOG, commitar, `git tag -a vX.Y.Z -m ...`, `git push --tags` e `gh release create vX.Y.Z --notes-file` com o trecho da versão; anexar `sentinela-clima-vX.Y.Z-site.zip` (conteúdo de `public/`). Não há pacote (npm, contêiner): o site é estático.
- CI (`.github/workflows/ci.yml`): `node scripts/check-html.mjs` (scripts inline compilam, ids únicos, metas, sem travessão; o travessão aceito na entrada de anos fica como `\u2014` na regex) e `deno task verify` (fmt, lint e `deno check` das Edge Functions, configurados em `deno.json`). Em `og-imagem.tsx`, `import * as React` (o import padrão quebra a checagem de tipos).
- CLI: `npx netlify-cli` (a instalação global falha por permissão em `/usr/local`; não usar sudo). A pasta está ligada ao site (`.netlify/state.json`, ignorado pelo git).
- Cota: uma visita nova consome ~600 chamadas ponderadas da Open-Meteo no primeiro minuto (ERA5 ~400, Tmax ~80, aba Rios ~110), perto do limite por minuto do plano gratuito. Cada visitante usa a cota do próprio IP.

## Pendências

1. Ideias: chave comercial opcional da Open-Meteo; alertas de outros órgãos estaduais (como a APAC em PE) e do Cemaden.
