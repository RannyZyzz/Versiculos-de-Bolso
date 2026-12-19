import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BOOKS, ORDEM_IDS, obterLivro, totalDeVersiculos, filtrarLivros } from "../js/books.js";

const IDS = [
  "GEN", "EXO", "LEV", "NUM", "DEU", "JOS", "JDG", "RUT", "1SA", "2SA",
  "1KI", "2KI", "1CH", "2CH", "EZR", "NEH", "EST", "JOB", "PSA", "PRO",
  "ECC", "SNG", "ISA", "JER", "LAM", "EZK", "DAN", "HOS", "JOL", "AMO",
  "OBA", "JON", "MIC", "NAM", "HAB", "ZEP", "HAG", "ZEC", "MAL", "MAT",
  "MRK", "LUK", "JHN", "ACT", "ROM", "1CO", "2CO", "GAL", "EPH", "PHP",
  "COL", "1TH", "2TH", "1TI", "2TI", "TIT", "PHM", "HEB", "JAS", "1PE",
  "2PE", "1JN", "2JN", "3JN", "JUD", "REV",
];

describe("catálogo dos 66 livros", () => {
  it("lista o cânon protestante completo, com Obadias e sem Judite", () => {
    assert.equal(BOOKS.length, 66);
    assert.deepEqual(ORDEM_IDS, IDS);
    assert.equal(BOOKS.filter((livro) => livro.testament === "OT").length, 39);
    assert.equal(BOOKS.filter((livro) => livro.testament === "NT").length, 27);
    assert.equal(obterLivro("OBA").name, "Obadias");
    assert.deepEqual(obterLivro("OBA").chapters, [21]);
    assert.equal(obterLivro("3JN").chapters[0], 15);
    assert.equal(obterLivro("PSA").chapters[118], 176);
    assert.equal(totalDeVersiculos(), 31104);
    const nomes = BOOKS.map((livro) => `${livro.id} ${livro.name}`).join(" ");
    assert.equal(/judite|jdt/i.test(nomes), false);
  });

  it("só aceita capítulos com ao menos um versículo e nomes únicos", () => {
    const nomes = new Set();
    for (const livro of BOOKS) {
      assert.ok(livro.name.trim());
      assert.equal(nomes.has(livro.name), false);
      nomes.add(livro.name);
      assert.ok(livro.chapters.length >= 1);
      for (const quantidade of livro.chapters) {
        assert.ok(Number.isInteger(quantidade) && quantidade >= 1);
      }
    }
  });

  it("filtra por testamento e por livro", () => {
    assert.equal(filtrarLivros(BOOKS, { testament: "NT" }).length, 27);
    assert.equal(filtrarLivros(BOOKS, { testament: "OT" }).every((livro) => livro.testament === "OT"), true);
    assert.deepEqual(
      filtrarLivros(BOOKS, { bookId: "JHN" }).map((livro) => livro.name),
      ["João"],
    );
    assert.equal(filtrarLivros(BOOKS, { testament: "NT", bookId: "GEN" }).length, 0);
  });
});
