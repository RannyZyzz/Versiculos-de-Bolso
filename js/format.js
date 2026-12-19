export const URL_DO_SITE = "https://rannyzyzz.github.io/Versiculos-de-Bolso/";

export function limparTexto(texto) {
  return String(texto || "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?»”])/g, "$1")
    .replace(/([«“])\s+/g, "$1")
    .trim();
}

export function formatarReferencia(verso) {
  if (verso?.reference && String(verso.reference).trim()) {
    return String(verso.reference).trim();
  }
  const nome = verso?.bookName || "Versículo";
  return `${nome} ${verso?.chapter}:${verso?.verse}`;
}

export function rotuloTraducao(id) {
  return id === "bpm" ? "BPM" : "ARC 1911";
}

export function formatarCompartilhamento(verso) {
  const texto = limparTexto(verso?.text);
  const referencia = formatarReferencia(verso);
  const traducao = rotuloTraducao(verso?.translationId);
  return `“${texto}”\n— ${referencia} (${traducao})\n${URL_DO_SITE}`;
}

export function nomeArquivoCard(referencia) {
  const base = String(referencia || "versiculo")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `versiculo-${base || "bolso"}.png`;
}
