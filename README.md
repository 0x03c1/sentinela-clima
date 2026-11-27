# Sentinela Clima

Aplicação web estática (um único `public/index.html`) para previsibilidade de chuva, temperatura, tempestades, ventania, cheias e terremotos, com análise do impacto do El Niño e da La Niña por cidade e região.

## Módulos

- **Amanhã**: probabilidades por ensemble (ECMWF IFS, NOAA GFS, DWD ICON; ~120 membros) comparadas à climatologia 1991 a 2020, próximos dias, risco para a saúde (calor, ar seco, sol e frio) com orientações para a população e alertas oficiais em vigor (INMET em todo o Brasil e APAC em Pernambuco).
- **El Niño e clima local**: ONI (NOAA CPC) desde 1950 cruzado com a reanálise ERA5 do local: correlação por estação, composição por fase, anos análogos, acumulado e extremos.
- **Comparar regiões**: correlação ONI × chuva para várias cidades, com mapa e perspectiva para a próxima estação a partir do ONI atual.
- **Clima por ano**: temperatura média, máximas, mínimas, dias de calor extremo e chuva de cada cidade, ano a ano desde 1991, comparando cidades e anos escolhidos (ex.: 2000, 2005, 2016-2021) e mês a mês.
- **Terremotos**: taxa histórica e probabilidade de Poisson (USGS, desde 1973) e eventos recentes.
- **Rios e cheias**: vazão GloFAS com previsão de 60 dias e limiares de retorno (série GloFAS disponível desde 1997).

## Compartilhar

Links com cidade (por exemplo `/?local=Tacaratu&lat=-9.100&lon=-38.150&uf=PE`) mostram, no WhatsApp e nas redes sociais, a temperatura atual da cidade e a previsão de amanhã num cartão gerado na hora (Netlify Edge Functions). Links sem cidade mostram a prévia geral.

## Fontes

Open-Meteo (Forecast, Ensemble, Archive/ERA5, Flood/GloFAS, Geocoding), NOAA CPC (ONI), USGS (FDSN Event API), OpenStreetMap. Fontes reserva, que assumem se a principal cair: MET Norway e CPTEC/INPE (previsão), NASA POWER (histórico) e Photon (busca). Todas consultadas diretamente pelo navegador, sem servidor nem chave de API.

## Publicação

Netlify, sem comando de build, publicando só a pasta `public/` (definido em `netlify.toml`). Cada push em `main` publica o site.

## Limites

A API gratuita da Open-Meteo é para uso não comercial e tem cotas por minuto, hora e dia; séries longas consomem mais cota. Terremotos não têm previsão de data e hora: o módulo mostra apenas probabilidades de longo prazo. A página mostra os alertas oficiais do INMET e da APAC, mas não substitui os canais oficiais (INMET, Cemaden, APAC, Defesa Civil 199).
