import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BOOKS, escolherReferencia, referenciaAnterior } from "../js/books.js";
import { chaveDataLocal, versiculoDoDia } from "../js/day.js";
import { formatarCompartilhamento, formatarReferencia, limparTexto, nomeArquivoCard, URL_DO_SITE } from "../js/format.js";
import { escolherOffline } from "../js/offline.js";
import { buscarVersiculo, urlDoVersiculo } from "../js/api.js";
import { alternarFavorito, filtrarFavoritos, lerFavoritos } from "../js/favorites.js";
import { rotuloTema, temaInicial } from "../js/theme.js";
import { quebrarLinhas } from "../js/card.js";

function memoria() {
  const mapa = new Map();
  return {
    getItem: (chave) => (mapa.has(chave) ? mapa.get(chave) : null),
    setItem: (chave, valor) => mapa.set(chave, String(valor)),
    removeItem: (chave) => mapa.delete(chave),
  };
}

function respostaOk(dados) {
  return {
    ok: true,
    status: 200,
    json: async () => dados,
  };
}

describe("versículo do dia", () => {
  it("é determinístico pela data local e muda no dia seguinte", () => {
    const manha = new Date(2026, 11, 19, 0, 5);
    const noite = new Date(2026, 11, 19, 23, 50);
    assert.equal(chaveDataLocal(manha), "2026-12-19");
    assert.equal(chaveDataLocal(new Date(2026, 0, 5)), "2026-01-05");
    assert.deepEqual(versiculoDoDia(manha, BOOKS), versiculoDoDia(noite, BOOKS));
    assert.notDeepEqual(versiculoDoDia(manha, BOOKS), versiculoDoDia(new Date(2026, 11, 20), BOOKS));
  });

  it("respeita o filtro e permanece dentro do capítulo", () => {
    const obadias = versiculoDoDia(new Date(2026, 5, 2), BOOKS, { bookId: "OBA" });
    assert.equal(obadias.bookId, "OBA");
    assert.equal(obadias.chapter, 1);
    assert.ok(obadias.verse >= 1 && obadias.verse <= 21);

    const novo = versiculoDoDia(new Date(2024, 0, 1), BOOKS, { testament: "NT" });
    assert.equal(BOOKS.find((livro) => livro.id === novo.bookId).testament, "NT");
    assert.deepEqual(novo, versiculoDoDia(new Date(2024, 0, 1), BOOKS, { testament: "NT" }));
  });
});

describe("referência e compartilhamento", () => {
  it("formata a referência e o texto com a tradução e o link da demo", () => {
    assert.equal(formatarReferencia({ reference: "  João 3:16  " }), "João 3:16");
    assert.equal(formatarReferencia({ bookName: "João", chapter: 3, verse: 16 }), "João 3:16");
    assert.equal(limparTexto("Olá   mundo ,  sim"), "Olá mundo, sim");
    const texto = formatarCompartilhamento({
      text: "Porque Deus amou o mundo",
      reference: "João 3:16",
      translationId: "arc1911",
    });
    assert.match(texto, /Porque Deus amou o mundo/);
    assert.match(texto, /João 3:16 \(ARC 1911\)/);
    assert.match(
      formatarCompartilhamento({ text: "a", reference: "João 3:16", translationId: "bpm" }),
      /João 3:16 \(BPM\)/,
    );
    assert.equal(URL_DO_SITE, "https://rannyzyzz.github.io/Versiculos-de-Bolso/");
    assert.ok(texto.endsWith(URL_DO_SITE));
    assert.equal(nomeArquivoCard("João 3:16"), "versiculo-joao-3-16.png");
  });

  it("escolhe outra referência aleatória sem sair do livro filtrado", () => {
    const valores = [0, 0, 0];
    let indice = 0;
    const ref = escolherReferencia(
      [{ id: "GEN", name: "Gênesis", testament: "OT", chapters: [2, 2] }],
      () => valores[indice++],
    );
    assert.deepEqual(ref, { bookId: "GEN", bookName: "Gênesis", chapter: 1, verse: 1 });
  });

  it("recua a referência de forma determinística quando o versículo não existe", () => {
    const livros = [
      { id: "GEN", name: "Gênesis", testament: "OT", chapters: [2, 2] },
      { id: "EXO", name: "Êxodo", testament: "OT", chapters: [3] },
    ];
    assert.equal(referenciaAnterior({ bookId: "EXO", chapter: 1, verse: 2 }, livros).verse, 1);
    assert.deepEqual(
      {
        chapter: referenciaAnterior({ bookId: "GEN", chapter: 2, verse: 1 }, livros).chapter,
        verse: referenciaAnterior({ bookId: "GEN", chapter: 2, verse: 1 }, livros).verse,
      },
      { chapter: 1, verse: 2 },
    );
    assert.equal(referenciaAnterior({ bookId: "GEN", chapter: 1, verse: 1 }, livros).bookId, "EXO");
  });
});

describe("fallback offline e API", () => {
  it("devolve o texto de domínio público mesmo sem rede", () => {
    const arc = escolherOffline({ bookId: "JHN", chapter: 3, verse: 16, translation: "arc1911" });
    const bpm = escolherOffline({ bookId: "JHN", chapter: 3, verse: 16, translation: "bpm" });
    assert.equal(arc.fonte, "offline");
    assert.match(arc.text, /amou o mundo/);
    assert.match(bpm.text, /unigênito/);
    assert.notEqual(arc.text, bpm.text);
    const fora = escolherOffline({ bookId: "OBA", chapter: 1, verse: 4, translation: "bpm" });
    assert.deepEqual(fora, escolherOffline({ bookId: "OBA", chapter: 1, verse: 4, translation: "bpm" }));
    assert.equal(fora.translationId, "bpm");
    assert.ok(fora.text.length > 20);
  });

  it("usa arc1911 por padrão e tenta no máximo três vezes antes do fallback", async () => {
    assert.equal(urlDoVersiculo({ bookId: "JHN", chapter: 3, verse: 16, translation: "almeida" }), "https://bible-api.com/JHN+3:16?translation=arc1911");
    const urls = [];
    const resultado = await buscarVersiculo({
      bookId: "JHN",
      chapter: 3,
      verse: 16,
      translation: "almeida",
      tentativas: 3,
      fetchImpl: async (endereco) => {
        urls.push(endereco);
        return { ok: false, status: 404 };
      },
      proxima: (atual) => ({ ...atual, verse: atual.verse - 1 }),
    });
    assert.deepEqual(urls, [
      "https://bible-api.com/JHN+3:16?translation=arc1911",
      "https://bible-api.com/JHN+3:15?translation=arc1911",
      "https://bible-api.com/JHN+3:14?translation=arc1911",
    ]);
    assert.equal(resultado.fonte, "offline");
    assert.equal(resultado.translationId, "arc1911");
    assert.equal(resultado.reference, "João 3:16");
    assert.match(resultado.text, /amou o mundo/);
  });

  it("cai no fallback quando a rede falha e não insiste depois do limite", async () => {
    const urls = [];
    const resultado = await buscarVersiculo({
      bookId: "OBA",
      chapter: 1,
      verse: 1,
      translation: "bpm",
      tentativas: 3,
      fetchImpl: async (endereco) => {
        urls.push(endereco);
        throw new TypeError("Failed to fetch");
      },
      proxima: () => ({ bookId: "GEN", chapter: 1, verse: 1 }),
    });
    assert.deepEqual(urls, [
      "https://bible-api.com/OBA+1:1?translation=bpm",
      "https://bible-api.com/OBA+1:1?translation=bpm",
      "https://bible-api.com/OBA+1:1?translation=bpm",
    ]);
    assert.equal(resultado.fonte, "offline");
    assert.equal(resultado.motivo, "rede");
    assert.equal(resultado.translationId, "bpm");
  });

  it("lê o texto da API quando a resposta vem correta", async () => {
    let url = "";
    const resultado = await buscarVersiculo({
      bookId: "PSA",
      chapter: 23,
      verse: 1,
      translation: "arc1911",
      fetchImpl: async (endereco) => {
        url = endereco;
        return respostaOk({
          reference: "Salmos 23:1",
          text: "O Senhor é o meu pastor, nada me faltará.\n",
          translation_id: "arc1911",
          translation_name: "Almeida Revista e Corrigida (Lisbon, 1911)",
          verses: [{ book_id: "PSA", book_name: "Salmos", chapter: 23, verse: 1 }],
        });
      },
    });
    assert.equal(url, "https://bible-api.com/PSA+23:1?translation=arc1911");
    assert.equal(resultado.fonte, "api");
    assert.equal(resultado.text, "O Senhor é o meu pastor, nada me faltará.");
    assert.equal(resultado.reference, "Salmos 23:1");
  });

  it("propaga o cancelamento da busca", async () => {
    const abortado = new Error("abortado");
    abortado.name = "AbortError";
    await assert.rejects(
      () => buscarVersiculo({
        bookId: "JHN",
        chapter: 3,
        verse: 16,
        fetchImpl: async () => {
          throw abortado;
        },
      }),
      { name: "AbortError" },
    );
  });
});

describe("favoritos, tema e card", () => {
  it("salva, remove e filtra favoritos ignorando acentos", () => {
    const guardado = memoria();
    const verso = {
      text: "Porque Deus amou o mundo",
      reference: "João 3:16",
      bookId: "JHN",
      bookName: "João",
      chapter: 3,
      verse: 16,
      translationId: "arc1911",
      translationName: "ARC",
    };
    const salvo = alternarFavorito(guardado, verso, new Date("2026-12-19T12:00:00Z"));
    assert.equal(salvo.salvo, true);
    assert.equal(lerFavoritos(guardado).length, 1);
    assert.equal(filtrarFavoritos(salvo.itens, { texto: "joao" }).length, 1);
    assert.equal(filtrarFavoritos(salvo.itens, { traducao: "bpm" }).length, 0);
    const removido = alternarFavorito(guardado, verso);
    assert.equal(removido.salvo, false);
    assert.equal(removido.itens.length, 0);
  });

  it("começa pelo esquema de cores do sistema e descreve o botão", () => {
    const guardado = memoria();
    assert.equal(temaInicial({ storage: guardado, prefereEscuro: true }), "dark");
    assert.equal(temaInicial({ storage: guardado, prefereEscuro: false }), "light");
    guardado.setItem("vdb.tema", "light");
    assert.equal(temaInicial({ storage: guardado, prefereEscuro: true }), "light");
    assert.equal(rotuloTema("dark").pressed, true);
    assert.equal(rotuloTema("dark").texto, "Tema claro");
    assert.equal(rotuloTema("light").pressed, false);
    assert.equal(rotuloTema("light").aria, "Ativar tema escuro");
  });

  it("quebra o texto do card em linhas que cabem na largura", () => {
    const linhas = quebrarLinhas("aa bb cc", (trecho) => trecho.length, 5);
    assert.deepEqual(linhas, ["aa bb", "cc"]);
    assert.deepEqual(quebrarLinhas("palavra", (trecho) => trecho.length * 10, 10), ["palavra"]);
  });
});
