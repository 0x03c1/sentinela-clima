// Prévia de link com o tempo da cidade: quando um robô de prévia (WhatsApp, Facebook, X, Telegram...) abre
// /?local=...&lat=...&lon=..., troca título, descrição e imagem pelas da cidade. Sem lat/lon, ou para visitantes, nada muda.
import type { Config, Context } from "https://edge.netlify.com";
import { amanhaTxt, BOTS, lugarDaURL, tempo } from "../lib/tempo.ts";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export default async (req: Request, ctx: Context) => {
  const u = new URL(req.url), L = lugarDaURL(u);
  if (!L) return; // sem cidade: prévia geral
  if (!BOTS.test(req.headers.get("user-agent") ?? "") && !u.searchParams.has("og")) return; // visitante: página normal
  const [res, w] = await Promise.all([ctx.next(), tempo(L.lat, L.lon).catch(() => null)]);
  if (!w || !(res.headers.get("content-type") ?? "").includes("text/html")) return res;
  let html = await res.text();
  const t = Math.round(w.t), titulo = `${L.nome} agora: ${t} °C, ${w.cond.toLowerCase()}`;
  const desc = `${
    amanhaTxt(w)
  } Atualizado às ${w.hora} (hora local). Veja a previsão, os alertas oficiais e os cuidados com a saúde no Sentinela Clima.`;
  const pagina = new URL(u);
  pagina.searchParams.delete("og");
  const hora = new Date().toISOString().slice(0, 13).replace(/\D/g, ""); // muda a URL da imagem a cada hora (redes guardam imagens por URL)
  const img = `${u.origin}/og/cidade.png?${new URLSearchParams({
    local: L.local,
    uf: L.uf,
    lat: L.lat.toFixed(3),
    lon: L.lon.toFixed(3),
    h: hora,
  })}`;
  const alt = `Previsão do tempo para ${L.nome}: ${t} °C agora, ${w.cond.toLowerCase()}`;
  const set = (attr: string, key: string, val: string) => {
    html = html.replace(new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`), (_m, a, b) => a + esc(val) + b);
  };
  set("name", "description", desc);
  for (
    const [k, v] of [
      ["og:title", titulo],
      ["og:description", desc],
      ["og:url", pagina.href],
      ["og:image", img],
      ["og:image:secure_url", img],
      ["og:image:type", "image/png"],
      ["og:image:alt", alt],
    ]
  ) set("property", k, v);
  for (
    const [k, v] of [["twitter:title", titulo], ["twitter:description", desc], ["twitter:image", img], [
      "twitter:image:alt",
      alt,
    ]]
  ) set("name", k, v);
  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(titulo)} | Sentinela Clima</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, (_m, a, b) => a + esc(pagina.href) + b);
  const h = new Headers(res.headers);
  h.delete("content-length");
  h.set("cache-control", "public, max-age=0, must-revalidate");
  h.set("x-previa", `cidade; fonte ${w.src}`);
  return new Response(html, { status: res.status, headers: h });
};

export const config: Config = { path: "/" };
