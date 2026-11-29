# Sentinela Clima

[![Verificação](https://github.com/0x03c1/sentinela-clima/actions/workflows/ci.yml/badge.svg)](https://github.com/0x03c1/sentinela-clima/actions/workflows/ci.yml)
[![Netlify](https://api.netlify.com/api/v1/badges/1921103b-dcc1-4315-8010-f1062273bd5d/deploy-status)](https://app.netlify.com/sites/sentinela-clima/deploys)
[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue.svg)](LICENSE)

**O tempo de hoje e amanhã na sua cidade, alertas oficiais e cuidados com a saúde.**
Site aberto e gratuito, feito para o celular, que responde em uma frase "como vai estar amanhã e o que eu faço", e vai além: chance de chuva, calor e tempestade por simulações de três centros de previsão, impacto do El Niño na sua região, clima de cada ano desde 1991, risco de terremoto e cheias de rios.

**Acesse:** https://sentinela-clima.netlify.app

<p align="center">
  <img src="docs/img/celular.png" alt="Sentinela Clima no celular: resumo de amanhã para Recife, temperatura agora, chance de chuva, máxima e nível de risco para a saúde" width="260">
  &nbsp;&nbsp;
  <img src="docs/img/desktop.png" alt="Sentinela Clima no computador: busca de cidade, mapa e cartões com a previsão" width="540">
</p>

## O que tem

| Aba | O que mostra |
| --- | --- |
| **Previsão** | Resumo de amanhã numa frase, alertas oficiais em vigor (INMET em todo o Brasil, APAC em Pernambuco), risco para a saúde (calor, ar seco, sol forte e frio) com o que fazer, próximos 7 dias, chances de chuva, ventania, trovoada forte e calor extremo calculadas por cerca de 120 simulações (ECMWF, NOAA, DWD) e comparadas ao normal da época. |
| **El Niño** | Índice ONI da NOAA desde 1950 cruzado com a chuva e a temperatura do local (reanálise ERA5): em que estação o El Niño pesa, anos parecidos com o atual, acumulado e extremos. |
| **Regiões** | Quanto o El Niño mexe com a chuva de várias cidades, em mapa e tabela, e o que esperar na próxima estação. |
| **Por ano** | Temperatura média, máximas, mínimas, dias de calor extremo e chuva de cada ano desde 1991, comparando cidades e anos escolhidos (ex.: 2000, 2005, 2016-2021). |
| **Terremotos** | Probabilidade de longo prazo por magnitude no raio escolhido (USGS, desde 1973) e eventos recentes. |
| **Rios** | Vazão do rio mais próximo (GloFAS) com 60 dias de previsão e limiares de cheia. |
| **Fontes** | Método, fontes e limites de cada número. |

Links com cidade (por exemplo [`/?local=Tacaratu&lat=-9.100&lon=-38.150&uf=PE`](https://sentinela-clima.netlify.app/?local=Tacaratu&lat=-9.100&lon=-38.150&uf=PE)) mostram, ao compartilhar no WhatsApp e nas redes, a temperatura atual e a previsão de amanhã daquela cidade num cartão gerado na hora.

## Como funciona

- **Sem servidor e sem chave de API.** A página é um único arquivo estático (`public/index.html`, sem build); o navegador consulta as APIs públicas direto.
- **Se uma fonte cai, outra assume.** Previsão: Open-Meteo, depois MET Norway, depois CPTEC/INPE. Histórico: ERA5, depois NASA POWER. Busca: Open-Meteo, depois Photon. A interface diz qual fonte respondeu.
- **Prévia de links:** duas Netlify Edge Functions (`netlify/edge-functions/`) só agem quando quem abre o link é um robô de prévia; para quem visita, nada muda.

```
public/                 o site publicado (index.html, ícones, og.jpg)
netlify/edge-functions/ prévia de link por cidade (Deno)
netlify/lib/            consulta do tempo e textos usados pelas funções
scripts/                verificações da CI
assets-src/             fonte do cartão geral de compartilhamento
docs/decisoes.md        decisões de projeto e o que não pode regredir
docs/img/               capturas de tela do README
```

## Rodar localmente

```sh
python3 -m http.server 8080 -d public   # ou: npx serve public
```

Abra http://localhost:8080. Para as Edge Functions, `npx netlify-cli dev`. Detalhes e verificações em [CONTRIBUTING.md](CONTRIBUTING.md).

## Fontes de dados

[Open-Meteo](https://open-meteo.com) (Forecast, Ensemble, Archive/ERA5, Flood/GloFAS, Geocoding; dados CC BY 4.0), ECMWF, NOAA, DWD, Copernicus (ERA5, GloFAS), [MET Norway](https://api.met.no) (CC BY 4.0), CPTEC/INPE via [BrasilAPI](https://brasilapi.com.br), [NASA POWER](https://power.larc.nasa.gov), NOAA CPC (ONI), [USGS](https://earthquake.usgs.gov/fdsnws/event/1/), [INMET](https://alertas2.inmet.gov.br), [APAC](https://www.apac.pe.gov.br), [IBGE](https://servicodados.ibge.gov.br), [Photon](https://photon.komoot.io) e mapas do [OpenStreetMap](https://www.openstreetmap.org/copyright).

## Limites

- A API gratuita da Open-Meteo é para uso não comercial e tem cotas por minuto, hora e dia por IP; séries longas gastam mais cota.
- Terremotos não têm previsão de data e hora: o site mostra só probabilidades de longo prazo.
- **Não é canal oficial.** Os alertas do INMET e da APAC são reproduzidos, mas não substituem os canais oficiais (INMET, Cemaden, APAC, Defesa Civil 199). As orientações de saúde não substituem atendimento médico (SAMU 192).

## Licença

Código sob a [licença MIT](LICENSE). Os dados exibidos pertencem às respectivas fontes e seguem as licenças delas.
