import { BOOKS } from "../js/books.js";
import { urlDoVersiculo } from "../js/api.js";

const famosos = [
  ["JHN", 3, 16],
  ["GEN", 1, 1],
  ["PSA", 23, 1],
  ["OBA", 1, 1],
  ["OBA", 1, 21],
  ["REV", 22, 21],
  ["3JN", 1, 1],
  ["1JN", 1, 1],
  ["SNG", 1, 1],
  ["MAL", 4, 1],
  ["PHP", 4, 13],
  ["MAT", 1, 1],
];

function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function consultar(referencia, translation) {
  const url = urlDoVersiculo({ ...referencia, translation });
  let ultimo;
  for (let tentativa = 1; tentativa <= 6; tentativa += 1) {
    const resposta = await fetch(url);
    if (resposta.status === 429) {
      ultimo = { url, status: 429, texto: "", id: "", translation: "" };
      await esperar(1500 * tentativa);
      continue;
    }
    const dados = await resposta.json().catch(() => ({}));
    ultimo = {
      url,
      status: resposta.status,
      texto: String(dados.text || "").trim(),
      id: dados.verses?.[0]?.book_id,
      translation: dados.translation_id,
    };
    if (resposta.ok && ultimo.texto && ultimo.id === referencia.bookId && ultimo.translation === translation) {
      return ultimo;
    }
    break;
  }
  const erro = new Error(`Falhou ${ultimo?.status} ${ultimo?.url || url}`);
  erro.detalhe = ultimo;
  throw erro;
}

const fila = [];
for (const livro of BOOKS) {
  const ultimoCapitulo = livro.chapters.length;
  const ultimoVerso = livro.chapters[ultimoCapitulo - 1];
  fila.push([{ bookId: livro.id, chapter: 1, verse: 1 }, "arc1911"]);
  fila.push([{ bookId: livro.id, chapter: 1, verse: 1 }, "bpm"]);
  fila.push([{ bookId: livro.id, chapter: ultimoCapitulo, verse: ultimoVerso }, "arc1911"]);
}
for (const [bookId, chapter, verse] of famosos) {
  fila.push([{ bookId, chapter, verse }, "arc1911"]);
  fila.push([{ bookId, chapter, verse }, "bpm"]);
}

let ok = 0;
for (const [referencia, translation] of fila) {
  await consultar(referencia, translation);
  ok += 1;
  if (ok % 20 === 0) console.log(`${ok}/${fila.length}`);
  await esperar(450);
}

console.log(`API ok: ${ok} chamadas em arc1911 e bpm.`);
