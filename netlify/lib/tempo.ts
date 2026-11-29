// Tempo atual e de amanhã para a prévia de links (Edge Functions do Netlify).
// Open-Meteo e, se falhar, MET Norway. Usado por og-cidade.ts (tags) e og-imagem.tsx (cartão PNG).

export type Tempo = {
  t: number;
  cond: string;
  hora: string;
  tx1: number | null;
  tn1: number | null;
  chance1: number | null;
  mm1: number | null;
  src: string;
};

const WMO: Record<number, string> = {
  0: "Céu limpo",
  1: "Predomínio de sol",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Nevoeiro",
  48: "Nevoeiro",
  51: "Garoa fraca",
  53: "Garoa",
  55: "Garoa forte",
  61: "Chuva fraca",
  63: "Chuva moderada",
  65: "Chuva forte",
  80: "Pancadas fracas",
  81: "Pancadas de chuva",
  82: "Pancadas fortes",
  95: "Trovoadas",
  96: "Trovoadas com granizo",
  99: "Trovoadas com granizo",
};
const MET: Record<string, string> = {
  clearsky: "Céu limpo",
  fair: "Predomínio de sol",
  partlycloudy: "Parcialmente nublado",
  cloudy: "Nublado",
  fog: "Nevoeiro",
  lightrain: "Chuva fraca",
  rain: "Chuva",
  heavyrain: "Chuva forte",
  lightrainshowers: "Pancadas fracas",
  rainshowers: "Pancadas de chuva",
  heavyrainshowers: "Pancadas fortes",
};
const metTxt = (c?: string) => {
  if (!c) return "Tempo";
  const b = c.replace(/_(day|night|polartwilight)$/, "");
  return /thunder/.test(b) ? "Trovoadas" : MET[b] ?? "Tempo";
};
const num = (x: unknown) => (typeof x === "number" && isFinite(x) ? x : null);

async function getJSON(url: string, ms = 3000) {
  // servidor: aqui pode usar AbortSignal (a restrição do getJSON da página vale só para o navegador)
  const r = await fetch(url, {
    signal: AbortSignal.timeout(ms),
    headers: { "User-Agent": "sentinela-clima.netlify.app (previa de links)" },
  });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
}

async function openMeteo(lat: number, lon: number): Promise<Tempo> {
  const j = await getJSON(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=auto&forecast_days=2&current=temperature_2m,weather_code` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum`,
  );
  const c = j.current, d = j.daily;
  if (num(c?.temperature_2m) === null) throw new Error("sem temperatura");
  return {
    t: c.temperature_2m,
    cond: WMO[c.weather_code] ?? "Tempo",
    hora: String(c.time).slice(11, 16).replace(":", "h"),
    tx1: num(d?.temperature_2m_max?.[1]),
    tn1: num(d?.temperature_2m_min?.[1]),
    chance1: num(d?.precipitation_probability_max?.[1]),
    mm1: num(d?.precipitation_sum?.[1]),
    src: "Open-Meteo",
  };
}

async function metNorway(lat: number, lon: number): Promise<Tempo> {
  const j = await getJSON(
    `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat.toFixed(3)}&lon=${lon.toFixed(3)}`,
  );
  const ts = j.properties?.timeseries;
  if (!ts?.length) throw new Error("vazio");
  const off = Math.round(lon / 15), loc = (s: string) => new Date(Date.parse(s) + off * 36e5).toISOString();
  const now = ts[0],
    today = loc(now.time).slice(0, 10),
    tom = new Date(Date.parse(today + "T12:00:00Z") + 864e5).toISOString().slice(0, 10);
  let tx = -99, tn = 99, mm = 0;
  for (const x of ts) {
    if (loc(x.time).slice(0, 10) !== tom) continue;
    const t = x.data.instant.details.air_temperature;
    tx = Math.max(tx, t);
    tn = Math.min(tn, t);
    mm += x.data.next_1_hours?.details?.precipitation_amount ?? 0;
  }
  return {
    t: now.data.instant.details.air_temperature,
    cond: metTxt((now.data.next_1_hours ?? now.data.next_6_hours)?.summary?.symbol_code),
    hora: loc(now.time).slice(11, 16).replace(":", "h"),
    tx1: tx > -99 ? tx : null,
    tn1: tn < 99 ? tn : null,
    chance1: null,
    mm1: Math.round(mm * 10) / 10,
    src: "MET Norway",
  };
}

export async function tempo(lat: number, lon: number): Promise<Tempo> {
  try {
    return await openMeteo(lat, lon);
  } catch {
    return await metNorway(lat, lon);
  }
}

/* coordenadas e nome a partir da URL (?local=&lat=&lon=&uf=); texto limitado e só para exibição */
export function lugarDaURL(u: URL) {
  const lat = parseFloat(u.searchParams.get("lat") ?? ""), lon = parseFloat(u.searchParams.get("lon") ?? "");
  if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  // Remove caracteres de controle e < > (o texto vai para atributos HTML e para a imagem)
  // deno-lint-ignore no-control-regex
  const limpa = (s: string | null, n: number) => (s ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
  const local = limpa(u.searchParams.get("local"), 40) || `Ponto ${lat.toFixed(2)}, ${lon.toFixed(2)}`,
    uf = limpa(u.searchParams.get("uf"), 30);
  return { lat, lon, local, uf, nome: /^[A-Z]{2}$/.test(uf) ? `${local} (${uf})` : local };
}

export function amanhaTxt(w: Tempo) {
  const r = (x: number | null) => (x === null ? "–" : String(Math.round(x)));
  const chuva = w.chance1 !== null
    ? (w.chance1 < 10 ? "sem chuva" : `chance de chuva de ${Math.round(w.chance1)}%`)
    : w.mm1 !== null
    ? (w.mm1 < 1 ? "sem chuva prevista" : `chuva prevista de ${Math.round(w.mm1)} mm`)
    : "";
  return `Amanhã: máxima de ${r(w.tx1)} °C e mínima de ${r(w.tn1)} °C${chuva ? ", " + chuva : ""}.`;
}

/* robôs que montam a prévia de links; visitantes comuns não passam pela função */
export const BOTS =
  /whatsapp|facebookexternalhit|facebot|meta-externalagent|twitterbot|telegrambot|linkedinbot|slackbot|discordbot|skypeuripreview|pinterest|redditbot|embedly|vkshare|applebot|iframely|mastodon|bluesky|cardyb|google-inspectiontool|googlebot|bingbot|snapchat|viber|line\/|kakaotalk/i;
