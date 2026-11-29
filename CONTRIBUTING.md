# Como contribuir

Obrigado pelo interesse. Issues e pull requests são bem-vindos, em português.

## Rodar localmente

O site não tem build: é um único arquivo, `public/index.html`.

```sh
python3 -m http.server 8080 -d public   # ou: npx serve public
```

Abra http://localhost:8080. Para testar também a prévia de links (Edge Functions), use `npx netlify-cli dev` e simule um robô:

```sh
curl -A "WhatsApp/2.24" "http://localhost:8888/?local=Recife&lat=-8.05&lon=-34.88&uf=PE" | grep og:
```

## Antes de abrir o PR

```sh
node scripts/check-html.mjs   # scripts inline compilam, ids únicos, metas presentes
deno task verify              # formatação, lint e tipos das Edge Functions
```

A CI roda os dois. Cada PR ganha uma prévia publicada pelo Netlify.

## Combinados

- Textos da interface em português do Brasil, para leigos ("simulações", não "ensemble"). Sem travessão: use vírgula, parênteses ou dois-pontos.
- Sem dependência nova de build. Bibliotecas só por CDN com versão fixa.
- APIs gratuitas, sem chave, com CORS liberado. Toda fonte nova precisa de reserva ou de aviso claro quando falhar.
- A cota gratuita da Open-Meteo é pequena: evite chamadas novas no carregamento e, nos testes, intercepte as respostas (veja `docs/decisoes.md`).
- `docs/decisoes.md` tem as decisões de projeto e o que não pode regredir (acessibilidade, ordem da aba Previsão, `getJSON` sem `AbortController`).
