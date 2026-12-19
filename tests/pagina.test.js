import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");

describe("página e PWA", () => {
  it("declara idioma, canonical, descrição e a região ao vivo", () => {
    assert.match(html, /lang="pt-BR"/);
    assert.match(html, /name="description"/);
    assert.match(html, /rel="canonical" href="https:\/\/rannyzyzz\.github\.io\/Versiculos-de-Bolso\/"/);
    assert.match(html, /property="og:url" content="https:\/\/rannyzyzz\.github\.io\/Versiculos-de-Bolso\/"/);
    assert.match(html, /aria-live="polite"/);
    assert.match(html, /favicon\.svg/);
    assert.match(html, /manifest\.webmanifest/);
    assert.equal(html.includes("adsbygoogle"), false);
    assert.equal(html.includes("translation=almeida"), false);
    assert.equal(html.includes("location.reload"), false);
  });

  it("não deixa os arquivos mortos da versão antiga", () => {
    for (const arquivo of ["ads.txt", "test.js", "reloadPage.js", "darkModeLocalStorage.js", "randomVersiculo.js", "50/50-gerarVersiculo.js", "style.css"]) {
      assert.equal(existsSync(new URL(`../${arquivo}`, import.meta.url)), false, arquivo);
    }
  });

  it("aponta o service worker para arquivos que existem", () => {
    const arquivos = [...sw.matchAll(/"\.\/[^"]+"/g)].map((achado) => achado[0].slice(1, -1));
    assert.ok(arquivos.includes("./index.html"));
    for (const arquivo of arquivos) {
      if (arquivo === "./") continue;
      assert.equal(existsSync(new URL(`../${arquivo.slice(2)}`, import.meta.url)), true, arquivo);
    }
  });
});
