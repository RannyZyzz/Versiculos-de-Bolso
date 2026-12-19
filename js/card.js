export function quebrarLinhas(texto, medir, larguraMaxima) {
  const palavras = String(texto || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const linhas = [];
  let atual = "";
  for (const palavra of palavras) {
    const candidata = atual ? `${atual} ${palavra}` : palavra;
    if (medir(candidata) <= larguraMaxima || !atual) {
      atual = candidata;
    } else {
      linhas.push(atual);
      atual = palavra;
    }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

function trilhaArredondada(ctx, x, y, largura, altura, raio) {
  ctx.beginPath();
  ctx.moveTo(x + raio, y);
  ctx.arcTo(x + largura, y, x + largura, y + altura, raio);
  ctx.arcTo(x + largura, y + altura, x, y + altura, raio);
  ctx.arcTo(x, y + altura, x, y, raio);
  ctx.arcTo(x, y, x + largura, y, raio);
  ctx.closePath();
}

function paleta(tema) {
  if (tema === "dark") {
    return {
      fundoA: "#1c1814",
      fundoB: "#0f0e0c",
      cartao: "#26211c",
      tinta: "#f6f0e6",
      suave: "#d9cbb8",
      acento: "#e7b15a",
      linha: "#6d5b45",
    };
  }
  return {
    fundoA: "#f7f1e6",
    fundoB: "#e6d9c6",
    cartao: "#fffaf3",
    tinta: "#1e1a16",
    suave: "#5e564c",
    acento: "#8c3d2f",
    linha: "#e4d3bf",
  };
}

export function gerarCard(verso, { tema = "light" } = {}) {
  const largura = 1080;
  const altura = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext("2d");
  const cores = paleta(tema);
  const serif = '"Noto Serif", "Iowan Old Style", Palatino, Georgia, serif';
  const sans = '"Noto Sans", "Segoe UI", sans-serif';

  const gradiente = ctx.createLinearGradient(0, 0, largura, altura);
  gradiente.addColorStop(0, cores.fundoA);
  gradiente.addColorStop(1, cores.fundoB);
  ctx.fillStyle = gradiente;
  ctx.fillRect(0, 0, largura, altura);

  trilhaArredondada(ctx, 72, 150, largura - 144, altura - 340, 48);
  ctx.fillStyle = cores.cartao;
  ctx.fill();
  ctx.strokeStyle = cores.linha;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = cores.acento;
  ctx.globalAlpha = 0.18;
  ctx.font = `180px ${serif}`;
  ctx.textAlign = "left";
  ctx.fillText("“", 120, 420);
  ctx.globalAlpha = 1;

  ctx.fillStyle = cores.acento;
  ctx.font = `600 28px ${sans}`;
  ctx.textAlign = "center";
  ctx.fillText("VERSÍCULOS DE BOLSO", largura / 2, 280);

  const texto = String(verso.text || "").trim();
  let tamanho = 64;
  let linhas = [];
  const larguraTexto = 820;
  while (tamanho >= 34) {
    ctx.font = `italic ${tamanho}px ${serif}`;
    linhas = quebrarLinhas(texto, (trecho) => ctx.measureText(trecho).width, larguraTexto);
    if (linhas.length * tamanho * 1.38 <= 780) break;
    tamanho -= 2;
  }

  ctx.fillStyle = cores.tinta;
  ctx.textAlign = "center";
  const alturaLinha = tamanho * 1.38;
  let y = 560;
  for (const linha of linhas) {
    ctx.fillText(linha, largura / 2, y);
    y += alturaLinha;
  }

  const referenciaY = Math.min(y + 70, 1480);
  ctx.strokeStyle = cores.acento;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(largura / 2 - 36, referenciaY - 46);
  ctx.lineTo(largura / 2 + 36, referenciaY - 46);
  ctx.stroke();

  ctx.fillStyle = cores.acento;
  ctx.font = `700 40px ${serif}`;
  ctx.fillText(verso.reference || "", largura / 2, referenciaY);

  ctx.fillStyle = cores.suave;
  ctx.font = `28px ${sans}`;
  const credito = verso.translationId === "bpm" ? "Bíblia Portuguesa Mundial" : "Almeida Revista e Corrigida, 1911";
  ctx.fillText(credito, largura / 2, referenciaY + 56);
  ctx.fillText("Domínio público", largura / 2, referenciaY + 100);

  ctx.fillStyle = cores.suave;
  const rodape = "rannyzyzz.github.io/Versiculos-de-Bolso";
  let tamanhoRodape = 26;
  while (tamanhoRodape > 16) {
    ctx.font = `${tamanhoRodape}px ${sans}`;
    if (ctx.measureText(rodape).width <= 860) break;
    tamanhoRodape -= 1;
  }
  ctx.fillText(rodape, largura / 2, 1760);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
        return;
      }
      const dataUrl = canvas.toDataURL("image/png");
      const binario = atob(dataUrl.split(",")[1]);
      const bytes = new Uint8Array(binario.length);
      for (let i = 0; i < binario.length; i += 1) bytes[i] = binario.charCodeAt(i);
      resolve(new Blob([bytes], { type: "image/png" }));
    }, "image/png");
  });
}
