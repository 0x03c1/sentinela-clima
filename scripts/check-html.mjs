// Confere public/index.html sem navegador: scripts inline compilam, ids não se repetem,
// metas de compartilhamento existem e não há travessão (regra de estilo do projeto).
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const erros = [];

const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
scripts.forEach((codigo, i) => {
  try {
    new vm.Script(codigo, { filename: `index.html#script${i + 1}` });
  } catch (e) {
    erros.push(`script inline ${i + 1}: ${e.message}`);
  }
});

const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const repetidos = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
if (repetidos.length) erros.push(`ids repetidos: ${repetidos.join(", ")}`);

for (const meta of ['property="og:title"', 'property="og:image"', 'name="twitter:card"', 'rel="canonical"']) {
  if (!html.includes(meta)) erros.push(`falta ${meta}`);
}

if (html.includes("—")) erros.push("há travessão (—) no texto; use vírgula, parênteses ou dois-pontos");

if (erros.length) {
  console.error(erros.map((e) => `✗ ${e}`).join("\n"));
  process.exit(1);
}
console.log(`✓ index.html: ${scripts.length} script(s) inline compilam, ${ids.length} ids únicos, metas de compartilhamento presentes`);
