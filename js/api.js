import { escolherOffline } from "./offline.js";
import { limparTexto } from "./format.js";

export const API_BASE = "https://bible-api.com";

export const TRADUCOES = [
  {
    id: "arc1911",
    rotulo: "ARC 1911",
    nome: "Almeida Revista e Corrigida (Lisboa, 1911)",
    credito: "Almeida Revista e Corrigida, Lisboa, 1911. Domínio público.",
  },
  {
    id: "bpm",
    rotulo: "BPM",
    nome: "Bíblia Portuguesa Mundial",
    credito: "Bíblia Portuguesa Mundial. Domínio público.",
  },
];

export function normalizarTraducao(id) {
  return id === "bpm" ? "bpm" : "arc1911";
}

export function obterTraducao(id) {
  const normal = normalizarTraducao(id);
  return TRADUCOES.find((item) => item.id === normal) ?? TRADUCOES[0];
}

export function urlDoVersiculo({ bookId, chapter, verse, translation }) {
  const params = new URLSearchParams({ translation: normalizarTraducao(translation) });
  return `${API_BASE}/${bookId}+${chapter}:${verse}?${params.toString()}`;
}

export async function buscarVersiculo({
  bookId,
  chapter,
  verse,
  translation,
  tentativas = 3,
  proxima,
  signal,
  fetchImpl = globalThis.fetch,
} = {}) {
  if (!bookId || !chapter || !verse) {
    throw new Error("Referência incompleta.");
  }

  const traducao = normalizarTraducao(translation);
  const limite = Math.min(5, Math.max(1, tentativas));
  let atual = { bookId, chapter, verse };
  let ultimoErro;

  for (let tentativa = 1; tentativa <= limite; tentativa += 1) {
    try {
      const url = urlDoVersiculo({ ...atual, translation: traducao });
      const resposta = await fetchImpl(url, signal ? { signal } : {});
      if (!resposta.ok) {
        const erro = new Error(`HTTP ${resposta.status}`);
        erro.status = resposta.status;
        throw erro;
      }
      let dados;
      try {
        dados = await resposta.json();
      } catch (erro) {
        erro.status = 502;
        throw erro;
      }
      const texto = limparTexto(dados.text);
      if (dados.error || !texto) {
        const erro = new Error(dados.error || "Resposta sem texto");
        erro.status = 404;
        throw erro;
      }
      const primeiro = dados.verses?.[0] ?? {};
      return {
        text: texto,
        reference: limparTexto(dados.reference) || `${primeiro.book_name || bookId} ${primeiro.chapter || atual.chapter}:${primeiro.verse || atual.verse}`,
        bookId: primeiro.book_id || atual.bookId,
        bookName: primeiro.book_name || "",
        chapter: primeiro.chapter || atual.chapter,
        verse: primeiro.verse || atual.verse,
        translationId: dados.translation_id || traducao,
        translationName: dados.translation_name || obterTraducao(traducao).nome,
        fonte: "api",
      };
    } catch (erro) {
      if (erro?.name === "AbortError") throw erro;
      ultimoErro = erro;
      const versoInexistente = erro?.status === 404;
      if (tentativa < limite && versoInexistente && typeof proxima === "function") {
        const seguinte = proxima(atual);
        if (seguinte?.bookId && seguinte.chapter && seguinte.verse) {
          atual = {
            bookId: seguinte.bookId,
            chapter: seguinte.chapter,
            verse: seguinte.verse,
          };
        }
      }
    }
  }

  const pedido = { bookId, chapter, verse, translation: traducao };
  const doPedido = escolherOffline(pedido);
  const pedidoExato = doPedido.bookId === bookId && doPedido.chapter === chapter && doPedido.verse === verse;
  const offline = pedidoExato
    ? doPedido
    : escolherOffline({
        bookId: atual.bookId,
        chapter: atual.chapter,
        verse: atual.verse,
        translation: traducao,
      });

  return {
    ...offline,
    motivo: ultimoErro?.status ? "http" : "rede",
  };
}
