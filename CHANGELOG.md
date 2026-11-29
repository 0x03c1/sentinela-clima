# Mudanças

Formato inspirado no [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versões seguem o [SemVer](https://semver.org/lang/pt-BR/).

## [Não lançado]

### Adicionado
- Ícone do GitHub no topo do site, com o número de estrelas ao lado quando houver (como em shadcn/ui, Supabase e Umami).
- Rodapé em todas as abas: projeto de código aberto (MIT), links para o GitHub, relatar problema, como contribuir e novidades, e telefones de emergência.

### Corrigido
- No computador, o menu de abas (Previsão, El Niño, Regiões...) ficava encostado na borda da janela; agora fica alinhado ao título e ao conteúdo em qualquer largura.

## [1.0.0] - 2026-11-28

Primeira versão pública.

### Adicionado
- Licença MIT, guia de contribuição, política de segurança e modelos de issue e PR.
- Verificação automática (GitHub Actions): scripts da página compilam, ids únicos, metas de compartilhamento presentes, e formatação, lint e tipos das Edge Functions com Deno.
- Capturas de tela e instruções para rodar localmente no README.

### Alterado
- Edge Functions formatadas pelo `deno fmt`, sem mudança de comportamento.

## [0.7.0] - 2026-11-27

### Adicionado
- Prévia ao compartilhar no WhatsApp e nas redes (Open Graph e X), com cartão geral, favicon e ícone para a tela inicial.
- Links com cidade (`?local=&lat=&lon=&uf=`) mostram na prévia a temperatura atual e a previsão de amanhã num cartão gerado na hora (Netlify Edge Functions). Visitantes recebem a página sem mudança.

## [0.6.0] - 2026-11-25

### Alterado
- Revisão de usabilidade para o público, celular primeiro: resumo de amanhã numa frase, abas com nomes curtos, aba Previsão reorganizada (alertas, saúde, próximos dias, chances), detalhes técnicos recolhidos, linguagem para leigos.
- Mapa no celular não arrasta a página; tocar abre "Ver o tempo neste ponto".

## [0.5.0] - 2026-11-25

### Adicionado
- Alertas oficiais em vigor do INMET (Brasil) e da APAC (Pernambuco) para o município, agrupados por risco.

### Alterado
- O alerta oficial passa a mandar no risco correspondente do quadro de saúde, sem repetir a mesma informação.

## [0.4.0] - 2026-11-25

### Adicionado
- Saúde: calor (índice de calor da NOAA), sol (UV da OMS), ar seco (níveis do INMET e da Defesa Civil) e frio, com orientações e telefones de emergência.
- Fontes reserva: MET Norway e CPTEC/INPE para a previsão, NASA POWER para o histórico, Photon para a busca.

## [0.3.0] - 2026-11-25

### Adicionado
- Aba Clima por ano: temperatura e chuva de cada cidade, ano a ano desde 1991, comparando anos escolhidos (ex.: 2000, 2005, 2016-2021).
- Comparar regiões: perspectiva para a próxima estação pelo ONI atual e busca para adicionar qualquer cidade.

## [0.2.0] - 2026-11-25

### Corrigido
- Membros do ensemble atribuídos ao centro de previsão certo; célula de rio com vazão real; ano em andamento.

### Alterado
- Acessibilidade (abas ARIA, contraste, alvos de toque de 44 px, link para pular ao conteúdo).
- Publicação no Netlify só da pasta `public/`.

## [0.1.0] - 2026-11-25

### Adicionado
- Primeira versão: previsão probabilística de amanhã por ensemble, impacto do El Niño e da La Niña por cidade, comparação de regiões, risco sísmico (USGS) e cheias de rios (GloFAS).

[Não lançado]: https://github.com/0x03c1/sentinela-clima/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/0x03c1/sentinela-clima/compare/v0.7.0...v1.0.0
[0.7.0]: https://github.com/0x03c1/sentinela-clima/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/0x03c1/sentinela-clima/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/0x03c1/sentinela-clima/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/0x03c1/sentinela-clima/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/0x03c1/sentinela-clima/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/0x03c1/sentinela-clima/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/0x03c1/sentinela-clima/releases/tag/v0.1.0
