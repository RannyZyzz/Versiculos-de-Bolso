import { BOOKS, filtrarLivros, obterLivro, escolherReferencia, referenciaAnterior } from "./books.js";
import { versiculoDoDia } from "./day.js";
import { buscarVersiculo, obterTraducao, TRADUCOES } from "./api.js";
import {
  alternarFavorito,
  estaFavorito,
  filtrarFavoritos,
  lerFavoritos,
  removerFavorito,
} from "./favorites.js";
import { formatarCompartilhamento, formatarReferencia, nomeArquivoCard, rotuloTraducao } from "./format.js";
import { aplicarTema, alternarTema, rotuloTema, salvarTema, temaInicial } from "./theme.js";
import { gerarCard } from "./card.js";
import { CHAVE_PIX, montarBrCode } from "./pix.js";
import { gerarQrSvg } from "./qrcode.js";

const CHAVE_PREFERENCIAS = "vdb.preferencias";

function criarStorage() {
  try {
    const sonda = "__vdb";
    globalThis.localStorage.setItem(sonda, "1");
    globalThis.localStorage.removeItem(sonda);
    return globalThis.localStorage;
  } catch {
    const mapa = new Map();
    return {
      getItem: (chave) => (mapa.has(chave) ? mapa.get(chave) : null),
      setItem: (chave, valor) => mapa.set(chave, String(valor)),
      removeItem: (chave) => mapa.delete(chave),
    };
  }
}

const storage = criarStorage();

const leitura = document.querySelector("#leitura");
const versiculo = document.querySelector("#versiculo");
const reference = document.querySelector("#reference");
const credito = document.querySelector("#credito");
const aviso = document.querySelector("#aviso");
const selo = document.querySelector("#selo");
const botaoNovo = document.querySelector("#novo-versiculo");
const botaoTema = document.querySelector("#tema");
const iconeTema = document.querySelector("#tema-icone");
const textoTema = document.querySelector("#tema-texto");
const botaoFavorito = document.querySelector("#favorito");
const botaoCopiar = document.querySelector("#copiar");
const botaoCompartilhar = document.querySelector("#compartilhar");
const botaoWhatsapp = document.querySelector("#whatsapp");
const botaoCard = document.querySelector("#gerar-card");
const botaoAbrirFavoritos = document.querySelector("#abrir-favoritos");
const contagemFavoritos = document.querySelector("#contagem-favoritos");
const gaveta = document.querySelector("#gaveta");
const painelFavoritos = document.querySelector("#painel-favoritos");
const listaFavoritos = document.querySelector("#lista-favoritos");
const filtroFavoritos = document.querySelector("#filtro-favoritos");
const filtroTraducaoFavoritos = document.querySelector("#filtro-traducao-favoritos");
const fecharFavoritos = document.querySelector("#fechar-favoritos");
const fundoFavoritos = document.querySelector("#fundo-favoritos");
const testamento = document.querySelector("#testamento");
const livroSelect = document.querySelector("#livro");
const traducaoSelect = document.querySelector("#traducao");
const modoDia = document.querySelector("#modo-dia");
const modoAleatorio = document.querySelector("#modo-aleatorio");
const bannerRede = document.querySelector("#banner-rede");
const toast = document.querySelector("#toast");
const dialogoCard = document.querySelector("#dialogo-card");
const cardPreview = document.querySelector("#card-preview");
const baixarCard = document.querySelector("#baixar-card");
const compartilharCard = document.querySelector("#compartilhar-card");
const fecharCard = document.querySelector("#fechar-card");
const botoesApoio = document.querySelectorAll("[data-abrir-apoio]");
const dialogoApoio = document.querySelector("#dialogo-apoio");
const fecharApoio = document.querySelector("#fechar-apoio");
const pixQr = document.querySelector("#pix-qr");
const pixCopiaCola = document.querySelector("#pix-copia-cola");
const pixChave = document.querySelector("#pix-chave");
const botaoCopiarPix = document.querySelector("#copiar-pix");
const botaoCopiarChave = document.querySelector("#copiar-chave");
const apoioStatus = document.querySelector("#apoio-status");
const brCodePix = montarBrCode();

const state = {
  modo: "dia",
  testament: "all",
  bookId: "",
  translation: "arc1911",
  atual: null,
  tema: "light",
};

let controlador = null;
let requisicao = 0;
let toastTimer = 0;
let urlDoCard = "";
let blobDoCard = null;
let elementoAntesDaGaveta = null;
let timerCopia = 0;

function preferenciasAtuais() {
  return {
    modo: state.modo,
    testament: state.testament,
    bookId: state.bookId,
    translation: state.translation,
  };
}

function salvarPreferencias() {
  storage.setItem(CHAVE_PREFERENCIAS, JSON.stringify(preferenciasAtuais()));
}

function lerPreferencias() {
  try {
    const dados = JSON.parse(storage.getItem(CHAVE_PREFERENCIAS) || "{}");
    if (dados.modo === "dia" || dados.modo === "aleatorio") state.modo = dados.modo;
    if (dados.testament === "all" || dados.testament === "OT" || dados.testament === "NT") {
      state.testament = dados.testament;
    }
    if (dados.translation === "arc1911" || dados.translation === "bpm") state.translation = dados.translation;
    if (dados.bookId && obterLivro(dados.bookId)) state.bookId = dados.bookId;
    if (state.bookId && state.testament !== "all") {
      const livro = obterLivro(state.bookId);
      if (livro.testament !== state.testament) state.bookId = "";
    }
  } catch {
    /* preferências antigas ou inválidas não impedem a leitura */
  }
}

function livrosDaSelecao() {
  return filtrarLivros(BOOKS, { testament: state.testament, bookId: state.bookId });
}

function popularLivros() {
  const atual = state.bookId;
  livroSelect.replaceChildren();
  const todos = document.createElement("option");
  todos.value = "";
  todos.textContent = "Todos os livros";
  livroSelect.append(todos);
  for (const livro of filtrarLivros(BOOKS, { testament: state.testament })) {
    const option = document.createElement("option");
    option.value = livro.id;
    option.textContent = livro.name;
    livroSelect.append(option);
  }
  const aindaExiste = [...livroSelect.options].some((option) => option.value === atual);
  livroSelect.value = aindaExiste ? atual : "";
  state.bookId = livroSelect.value;
}

function sincronizarControles() {
  testamento.value = state.testament;
  traducaoSelect.value = state.translation;
  modoDia.setAttribute("aria-pressed", String(state.modo === "dia"));
  modoAleatorio.setAttribute("aria-pressed", String(state.modo === "aleatorio"));
  popularLivros();
}

function textoSelo() {
  if (state.modo === "dia") {
    const formato = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long" });
    return `Versículo do dia · ${formato.format(new Date())}`;
  }
  const partes = [];
  if (state.testament === "OT") partes.push("Antigo Testamento");
  if (state.testament === "NT") partes.push("Novo Testamento");
  if (state.bookId) partes.push(obterLivro(state.bookId).name);
  return partes.length ? `Aleatório · ${partes.join(" · ")}` : "Aleatório · todos os livros";
}

function definirCarregando(ativo) {
  leitura.setAttribute("aria-busy", String(ativo));
  botaoNovo.disabled = ativo;
  leitura.classList.toggle("carregando", ativo);
}

function mensagemOffline(verso) {
  if (verso?.fonte !== "offline") return "";
  if (!navigator.onLine || verso.motivo === "rede") {
    return "Sem conexão no momento. Este versículo vem da coleção salva no aparelho.";
  }
  return "A API não respondeu agora. Mostrando um versículo da coleção local, em domínio público.";
}

function renderizar(verso) {
  state.atual = verso;
  selo.textContent = verso.fonte === "favorito"
    ? `Favorito · ${rotuloTraducao(verso.translationId)}`
    : verso.fonte === "offline"
      ? "Coleção offline"
      : textoSelo();
  versiculo.textContent = verso.text;
  reference.textContent = formatarReferencia(verso);
  const traducao = obterTraducao(verso.translationId);
  credito.textContent = `${traducao.nome} · domínio público`;
  aviso.textContent = mensagemOffline(verso);
  atualizarBotaoFavorito();
}

function mostrarToast(mensagem) {
  toast.textContent = mensagem;
  toast.dataset.show = "true";
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.dataset.show = "false";
  }, 2800);
}

function referenciaDaTela() {
  if (state.modo === "dia") {
    return versiculoDoDia(new Date(), BOOKS, {
      testament: state.testament,
      bookId: state.bookId,
    });
  }
  return escolherReferencia(livrosDaSelecao());
}

async function carregar({ referencia, manterReferencia = false } = {}) {
  const id = ++requisicao;
  controlador?.abort();
  controlador = new AbortController();
  const signal = controlador.signal;
  definirCarregando(true);
  if (!versiculo.textContent) versiculo.textContent = "Buscando um versículo…";

  let ref;
  try {
    if (referencia) ref = referencia;
    else if (manterReferencia && state.atual?.bookId) {
      ref = {
        bookId: state.atual.bookId,
        bookName: state.atual.bookName,
        chapter: state.atual.chapter,
        verse: state.atual.verse,
      };
    } else ref = referenciaDaTela();
  } catch (erro) {
    if (id === requisicao) {
      aviso.textContent = erro.message;
      definirCarregando(false);
    }
    return;
  }

  try {
    const livros = livrosDaSelecao();
    const verso = await buscarVersiculo({
      bookId: ref.bookId,
      chapter: ref.chapter,
      verse: ref.verse,
      translation: state.translation,
      tentativas: 3,
      signal,
      proxima: state.modo === "dia"
        ? (atual) => referenciaAnterior(atual, livros.length ? livros : BOOKS)
        : () => escolherReferencia(livros.length ? livros : BOOKS),
    });
    if (id !== requisicao) return;
    renderizar(verso);
  } catch (erro) {
    if (erro?.name === "AbortError" || id !== requisicao) return;
    aviso.textContent = "Não foi possível abrir o versículo.";
  } finally {
    if (id === requisicao) definirCarregando(false);
  }
}

function atualizarBotaoFavorito() {
  const lista = lerFavoritos(storage);
  const salvo = estaFavorito(lista, state.atual);
  botaoFavorito.setAttribute("aria-pressed", String(salvo));
  botaoFavorito.textContent = salvo ? "Salvo" : "Salvar";
  botaoFavorito.setAttribute(
    "aria-label",
    salvo ? "Remover versículo dos favoritos" : "Salvar versículo nos favoritos",
  );
  contagemFavoritos.textContent = String(lista.length);
  botaoAbrirFavoritos.setAttribute(
    "aria-label",
    lista.length ? `Abrir favoritos, ${lista.length} salvos` : "Abrir favoritos",
  );
}

function renderizarFavoritos() {
  const lista = filtrarFavoritos(lerFavoritos(storage), {
    texto: filtroFavoritos.value,
    traducao: filtroTraducaoFavoritos.value,
  });
  listaFavoritos.replaceChildren();
  if (!lista.length) {
    const vazio = document.createElement("p");
    vazio.className = "vazio";
    vazio.textContent = filtroFavoritos.value.trim()
      ? "Nenhum favorito corresponde a esse filtro."
      : "Nenhum versículo salvo ainda. Use Salvar para guardar o que estiver na tela.";
    listaFavoritos.append(vazio);
    return;
  }

  for (const item of lista) {
    const artigo = document.createElement("article");
    artigo.className = "item-favorito";

    const ler = document.createElement("button");
    ler.type = "button";
    ler.className = "ler-favorito";
    ler.setAttribute("aria-label", `Ler favorito ${item.reference}`);
    const trecho = document.createElement("span");
    trecho.className = "trecho";
    trecho.textContent = item.text;
    const ref = document.createElement("span");
    ref.className = "ref";
    ref.textContent = `${item.reference} · ${rotuloTraducao(item.translationId)}`;
    ler.append(trecho, ref);
    ler.addEventListener("click", () => {
      renderizar({ ...item, fonte: "favorito" });
      fecharGaveta();
    });

    const remover = document.createElement("button");
    remover.type = "button";
    remover.className = "remover-favorito";
    remover.textContent = "Remover";
    remover.setAttribute("aria-label", `Remover favorito ${item.reference}`);
    remover.addEventListener("click", () => {
      removerFavorito(storage, item.id);
      atualizarBotaoFavorito();
      renderizarFavoritos();
      mostrarToast("Favorito removido");
    });

    artigo.append(ler, remover);
    listaFavoritos.append(artigo);
  }
}

function abrirGaveta() {
  elementoAntesDaGaveta = document.activeElement;
  renderizarFavoritos();
  gaveta.hidden = false;
  document.body.classList.add("travado");
  fecharFavoritos.focus();
}

function fecharGaveta() {
  gaveta.hidden = true;
  document.body.classList.remove("travado");
  if (elementoAntesDaGaveta instanceof HTMLElement) elementoAntesDaGaveta.focus();
}

function aplicarRotuloTema() {
  const rotulo = rotuloTema(state.tema);
  botaoTema.setAttribute("aria-pressed", String(rotulo.pressed));
  botaoTema.setAttribute("aria-label", rotulo.aria);
  iconeTema.textContent = rotulo.icone;
  textoTema.textContent = rotulo.texto;
}

async function escreverClipboard(texto) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(texto);
      return true;
    }
  } catch {
    /* o navegador recusou a área de transferência; tenta o caminho antigo */
  }
  try {
    const area = document.createElement("textarea");
    area.value = texto;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.append(area);
    area.select();
    const copiou = document.execCommand("copy");
    area.remove();
    return copiou;
  } catch {
    return false;
  }
}

async function copiarTexto() {
  if (!state.atual) return;
  const texto = formatarCompartilhamento(state.atual);
  const copiou = await escreverClipboard(texto);
  mostrarToast(copiou ? "Versículo copiado" : "Não foi possível copiar");
}

function prepararApoio() {
  pixQr.innerHTML = gerarQrSvg(brCodePix);
  pixQr.querySelector("svg")?.setAttribute("aria-hidden", "true");
  pixCopiaCola.textContent = brCodePix;
  pixChave.textContent = CHAVE_PIX;
}

function restaurarBotoesCopia() {
  for (const botao of [botaoCopiarPix, botaoCopiarChave]) {
    if (!botao.dataset.rotulo) continue;
    botao.textContent = botao.dataset.rotulo;
    botao.classList.remove("copiado");
  }
}

function abrirApoio() {
  apoioStatus.textContent = "";
  restaurarBotoesCopia();
  document.body.classList.add("travado");
  if (!dialogoApoio.open) dialogoApoio.showModal();
}

async function copiarDoApoio(botao, texto, confirmacao) {
  if (!botao.dataset.rotulo) botao.dataset.rotulo = botao.textContent;
  const copiou = await escreverClipboard(texto);
  restaurarBotoesCopia();
  botao.textContent = copiou ? "Copiado" : "Não foi possível copiar";
  botao.classList.toggle("copiado", copiou);
  apoioStatus.textContent = copiou ? confirmacao : "Não foi possível copiar";
  window.clearTimeout(timerCopia);
  timerCopia = window.setTimeout(() => {
    restaurarBotoesCopia();
  }, 2200);
}

async function compartilharTexto() {
  if (!state.atual) return;
  const texto = formatarCompartilhamento(state.atual);
  if (navigator.share) {
    try {
      await navigator.share({ title: "Versículos de Bolso", text: texto });
      return;
    } catch (erro) {
      if (erro?.name === "AbortError") return;
    }
  }
  await copiarTexto();
}

function compartilharWhatsapp() {
  if (!state.atual) return;
  const texto = formatarCompartilhamento(state.atual);
  const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function revogarCard() {
  if (urlDoCard) URL.revokeObjectURL(urlDoCard);
  urlDoCard = "";
  blobDoCard = null;
}

async function abrirCard() {
  if (!state.atual) return;
  botaoCard.disabled = true;
  try {
    revogarCard();
    blobDoCard = await gerarCard(state.atual, { tema: state.tema });
    urlDoCard = URL.createObjectURL(blobDoCard);
    cardPreview.src = urlDoCard;
    cardPreview.alt = `Card do versículo ${formatarReferencia(state.atual)} pronto para baixar`;
    const podeArquivo = typeof navigator.canShare === "function"
      && navigator.canShare({ files: [new File([blobDoCard], "versiculo.png", { type: "image/png" })] });
    compartilharCard.hidden = !podeArquivo;
    dialogoCard.showModal();
  } catch {
    mostrarToast("Não foi possível gerar o card");
  } finally {
    botaoCard.disabled = false;
  }
}

function baixarImagem() {
  if (!urlDoCard || !state.atual) return;
  const link = document.createElement("a");
  link.href = urlDoCard;
  link.download = nomeArquivoCard(formatarReferencia(state.atual));
  link.click();
  mostrarToast("Card baixado");
}

async function compartilharImagem() {
  if (!blobDoCard || !state.atual) return;
  const arquivo = new File([blobDoCard], nomeArquivoCard(formatarReferencia(state.atual)), {
    type: "image/png",
  });
  try {
    await navigator.share({
      files: [arquivo],
      title: formatarReferencia(state.atual),
      text: formatarCompartilhamento(state.atual),
    });
  } catch (erro) {
    if (erro?.name !== "AbortError") mostrarToast("Não foi possível compartilhar a imagem");
  }
}

function atualizarBannerRede() {
  bannerRede.hidden = navigator.onLine;
}

function registrarServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  const registrar = () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      /* o app continua útil mesmo se o service worker não instalar */
    });
  };
  if (document.readyState === "complete") registrar();
  else window.addEventListener("load", registrar);
}

function prenderFoco(evento) {
  if (evento.key !== "Tab" || gaveta.hidden) return;
  const focaveis = [...painelFavoritos.querySelectorAll("button, input, select")]
    .filter((elemento) => !elemento.disabled && elemento.offsetParent !== null);
  if (!focaveis.length) return;
  const primeiro = focaveis[0];
  const ultimo = focaveis[focaveis.length - 1];
  if (evento.shiftKey && document.activeElement === primeiro) {
    evento.preventDefault();
    ultimo.focus();
  } else if (!evento.shiftKey && document.activeElement === ultimo) {
    evento.preventDefault();
    primeiro.focus();
  }
}

botaoNovo.addEventListener("click", () => {
  carregar();
});

modoDia.addEventListener("click", () => {
  state.modo = "dia";
  sincronizarControles();
  salvarPreferencias();
  carregar();
});

modoAleatorio.addEventListener("click", () => {
  state.modo = "aleatorio";
  sincronizarControles();
  salvarPreferencias();
  carregar();
});

testamento.addEventListener("change", () => {
  state.testament = testamento.value;
  if (state.bookId) {
    const livro = obterLivro(state.bookId);
    if (state.testament !== "all" && livro?.testament !== state.testament) state.bookId = "";
  }
  sincronizarControles();
  salvarPreferencias();
  carregar();
});

livroSelect.addEventListener("change", () => {
  state.bookId = livroSelect.value;
  salvarPreferencias();
  carregar();
});

traducaoSelect.addEventListener("change", () => {
  state.translation = traducaoSelect.value;
  salvarPreferencias();
  carregar({ manterReferencia: true });
});

botaoTema.addEventListener("click", () => {
  state.tema = alternarTema(state.tema);
  aplicarTema(state.tema);
  salvarTema(state.tema, storage);
  aplicarRotuloTema();
});

botaoFavorito.addEventListener("click", () => {
  if (!state.atual?.text) return;
  try {
    const resultado = alternarFavorito(storage, state.atual);
    atualizarBotaoFavorito();
    mostrarToast(resultado.salvo ? "Versículo salvo nos favoritos" : "Versículo removido dos favoritos");
  } catch {
    mostrarToast("Não foi possível salvar o favorito");
  }
});

botaoCopiar.addEventListener("click", () => {
  copiarTexto();
});
botaoCompartilhar.addEventListener("click", () => {
  compartilharTexto();
});
botaoWhatsapp.addEventListener("click", () => {
  compartilharWhatsapp();
});
botaoCard.addEventListener("click", () => {
  abrirCard();
});
baixarCard.addEventListener("click", baixarImagem);
compartilharCard.addEventListener("click", () => {
  compartilharImagem();
});
fecharCard.addEventListener("click", () => dialogoCard.close());
dialogoCard.addEventListener("close", revogarCard);

botaoAbrirFavoritos.addEventListener("click", abrirGaveta);
fecharFavoritos.addEventListener("click", fecharGaveta);
fundoFavoritos.addEventListener("click", fecharGaveta);
filtroFavoritos.addEventListener("input", renderizarFavoritos);
filtroTraducaoFavoritos.addEventListener("change", renderizarFavoritos);
for (const botao of botoesApoio) botao.addEventListener("click", abrirApoio);
fecharApoio.addEventListener("click", () => dialogoApoio.close());
dialogoApoio.addEventListener("click", (evento) => {
  if (evento.target === dialogoApoio) dialogoApoio.close();
});
dialogoApoio.addEventListener("close", () => {
  document.body.classList.remove("travado");
  window.clearTimeout(timerCopia);
  restaurarBotoesCopia();
  apoioStatus.textContent = "";
});
botaoCopiarPix.addEventListener("click", () => {
  copiarDoApoio(botaoCopiarPix, brCodePix, "Pix Copia e Cola copiado");
});
botaoCopiarChave.addEventListener("click", () => {
  copiarDoApoio(botaoCopiarChave, CHAVE_PIX, "Chave aleatória copiada");
});

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && dialogoApoio.open) {
    evento.preventDefault();
    dialogoApoio.close();
  }
  if (evento.key === "Escape" && !gaveta.hidden) fecharGaveta();
  prenderFoco(evento);
});

window.addEventListener("online", atualizarBannerRede);
window.addEventListener("offline", atualizarBannerRede);

for (const traducao of TRADUCOES) {
  const option = document.createElement("option");
  option.value = traducao.id;
  option.textContent = traducao.rotulo;
  traducaoSelect.append(option);
}

state.tema = temaInicial({
  storage: storage,
  prefereEscuro: window.matchMedia("(prefers-color-scheme: dark)").matches,
});
aplicarTema(state.tema);
aplicarRotuloTema();
lerPreferencias();
sincronizarControles();
atualizarBannerRede();
atualizarBotaoFavorito();
prepararApoio();
registrarServiceWorker();
carregar();
