import { escolherPorSemente, filtrarLivros } from "./books.js";

export function chaveDataLocal(data = new Date()) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

export function versiculoDoDia(data = new Date(), livros, filtro = {}) {
  const lista = filtrarLivros(livros, filtro);
  const semente = [chaveDataLocal(data), filtro.testament || "all", filtro.bookId || "todos"].join("|");
  return escolherPorSemente(semente, lista);
}
