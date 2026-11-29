// Cartão PNG 1200x630 com o tempo da cidade, para a prévia de links (og:image). Se algo falhar, redireciona para /og.jpg.
import * as React from "https://esm.sh/react@18.2.0";
import { ImageResponse } from "https://deno.land/x/og_edge@0.0.6/mod.ts";
import type { Config } from "https://edge.netlify.com";
import { lugarDaURL, tempo } from "../lib/tempo.ts";

const FONTES = [
  [
    "Red Hat Display",
    800,
    "https://fonts.gstatic.com/s/redhatdisplay/v21/8vIf7wUr0m80wwYf0QCXZzYzUoTK8RZQvRd-D1NYbuyRckg.ttf",
  ],
  ["Red Hat Text", 500, "https://fonts.gstatic.com/s/redhattext/v19/RrQCbohi_ic6B3yVSzGBrMx6ZI_cy1A6Ok2ML4pwVrY.ttf"],
  ["Red Hat Text", 700, "https://fonts.gstatic.com/s/redhattext/v19/RrQCbohi_ic6B3yVSzGBrMx6ZI_cy1A6Ok2ML193VrY.ttf"],
] as const;
let fontes: Promise<{ name: string; data: ArrayBuffer; weight: 500 | 700 | 800; style: "normal" }[]> | null = null;
const carregarFontes = () =>
  fontes ??= Promise.all(
    FONTES.map(async ([name, weight, url]) => ({
      name,
      weight,
      style: "normal" as const,
      data: await (await fetch(url)).arrayBuffer(),
    })),
  );

const corTemp = (t: number) => (t >= 35 ? "#ff7a5c" : t >= 30 ? "#f7e463" : t >= 18 ? "#4fc1c6" : "#7fb2ff");
const caixa = (rot: string, val: string) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      padding: "16px 24px",
      marginRight: 18,
      borderRadius: 16,
      backgroundColor: "#121d47",
      border: "2px solid rgba(169,179,224,.22)",
    }}
  >
    <div style={{ fontSize: 24, color: "#a9b3e0" }}>{rot}</div>
    <div style={{ fontSize: 36, fontWeight: 700, marginTop: 4 }}>{val}</div>
  </div>
);

export default async (req: Request) => {
  const u = new URL(req.url), L = lugarDaURL(u);
  try {
    if (!L) throw new Error("sem local");
    const [w, fonts] = await Promise.all([tempo(L.lat, L.lon), carregarFontes()]);
    const t = Math.round(w.t), r = (x: number | null) => (x === null ? "–" : String(Math.round(x)));
    const chuva = w.chance1 !== null ? `${Math.round(w.chance1)}%` : w.mm1 !== null ? `${Math.round(w.mm1)} mm` : "–";
    const nome = L.nome.length > 26 ? L.nome.slice(0, 25) + "…" : L.nome;
    return new ImageResponse(
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "52px 72px 44px",
          color: "#eef1ff",
          fontFamily: "Red Hat Text",
          backgroundImage: "linear-gradient(160deg, #16245f 0%, #0b1433 65%)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{ display: "flex", fontFamily: "Red Hat Display", fontWeight: 800, fontSize: 34, color: "#4fc1c6" }}
          >
            Sentinela Clima
          </div>
          <div style={{ fontSize: 22, color: "#a9b3e0" }}>sentinela-clima.netlify.app</div>
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 26,
            fontFamily: "Red Hat Display",
            fontWeight: 800,
            fontSize: nome.length > 18 ? 54 : 66,
          }}
        >
          {nome}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", marginTop: 4 }}>
          <div
            style={{
              display: "flex",
              fontFamily: "Red Hat Display",
              fontWeight: 800,
              fontSize: 176,
              lineHeight: 1,
              color: corTemp(t),
            }}
          >
            {`${t}°C`}
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 34, marginBottom: 22 }}>
            <div style={{ fontSize: 42, fontWeight: 700 }}>{w.cond}</div>
            <div style={{ fontSize: 28, color: "#c3cbf0", marginTop: 4 }}>{`agora, às ${w.hora}`}</div>
          </div>
        </div>
        <div style={{ display: "flex", marginTop: "auto" }}>
          {caixa("Amanhã (mín. / máx.)", `${r(w.tn1)}° / ${r(w.tx1)} °C`)}
          {caixa(w.chance1 !== null ? "Chance de chuva amanhã" : "Chuva amanhã", chuva)}
        </div>
        <div
          style={{
            display: "flex",
            height: 12,
            borderRadius: 6,
            marginTop: 26,
            backgroundImage: "linear-gradient(90deg, #57c785, #f7e463 40%, #f59f4a 70%, #e8452c)",
          }}
        />
      </div>,
      {
        width: 1200,
        height: 630,
        fonts,
        headers: {
          "cache-control": "public, max-age=600",
          "netlify-cdn-cache-control": "public, s-maxage=600",
          "netlify-vary": "query",
        },
      },
    );
  } catch (e) {
    console.log("og-imagem: usando imagem geral:", (e as Error).message);
    return Response.redirect(new URL("/og.jpg", req.url).href, 302);
  }
};

export const config: Config = { path: "/og/cidade.png", cache: "manual" };
