export const CHAVE_TEMA = "vdb.tema";

export function temaSalvo(storage) {
  const valor = storage.getItem(CHAVE_TEMA);
  return valor === "light" || valor === "dark" ? valor : null;
}

export function temaInicial({ storage, prefereEscuro }) {
  return temaSalvo(storage) ?? (prefereEscuro ? "dark" : "light");
}

export function alternarTema(atual) {
  return atual === "dark" ? "light" : "dark";
}

export function aplicarTema(tema, raiz = document.documentElement) {
  raiz.dataset.theme = tema;
  raiz.style.colorScheme = tema;
  const cor = tema === "dark" ? "#141210" : "#f3efe6";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", cor);
}

export function salvarTema(tema, storage) {
  storage.setItem(CHAVE_TEMA, tema);
}

export function rotuloTema(tema) {
  if (tema === "dark") {
    return {
      pressed: true,
      texto: "Tema claro",
      icone: "☀",
      aria: "Ativar tema claro",
    };
  }
  return {
    pressed: false,
    texto: "Tema escuro",
    icone: "☾",
    aria: "Ativar tema escuro",
  };
}
