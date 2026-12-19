export const CHAVE_FAVORITOS = "vdb.favoritos";

export function idFavorito(verso) {
  return `${verso.translationId}:${verso.bookId}:${verso.chapter}:${verso.verse}`;
}

function normalizarBusca(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
}

export function lerFavoritos(storage) {
  try {
    const bruto = storage.getItem(CHAVE_FAVORITOS);
    if (!bruto) return [];
    const dados = JSON.parse(bruto);
    const itens = Array.isArray(dados) ? dados : dados?.itens;
    if (!Array.isArray(itens)) return [];
    return itens.filter((item) => item && item.id && item.text && item.reference);
  } catch {
    return [];
  }
}

function gravar(storage, itens) {
  storage.setItem(CHAVE_FAVORITOS, JSON.stringify({ versao: 1, itens }));
}

export function alternarFavorito(storage, verso, agora = new Date()) {
  const itens = lerFavoritos(storage);
  const id = idFavorito(verso);
  const existe = itens.some((item) => item.id === id);
  const proximos = existe
    ? itens.filter((item) => item.id !== id)
    : [
        {
          id,
          text: verso.text,
          reference: verso.reference,
          bookId: verso.bookId,
          bookName: verso.bookName,
          chapter: verso.chapter,
          verse: verso.verse,
          translationId: verso.translationId,
          translationName: verso.translationName,
          savedAt: agora.toISOString(),
        },
        ...itens,
      ];
  gravar(storage, proximos);
  return { itens: proximos, salvo: !existe };
}

export function removerFavorito(storage, id) {
  const itens = lerFavoritos(storage).filter((item) => item.id !== id);
  gravar(storage, itens);
  return itens;
}

export function filtrarFavoritos(lista, { texto = "", traducao = "all" } = {}) {
  const consulta = normalizarBusca(texto.trim());
  return lista.filter((item) => {
    if (traducao !== "all" && item.translationId !== traducao) return false;
    if (!consulta) return true;
    const alvo = normalizarBusca(`${item.text} ${item.reference} ${item.bookName || ""}`);
    return alvo.includes(consulta);
  });
}

export function estaFavorito(lista, verso) {
  if (!verso) return false;
  const id = idFavorito(verso);
  return lista.some((item) => item.id === id);
}
