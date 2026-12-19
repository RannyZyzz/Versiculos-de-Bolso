const EC_M = [
  null,
  [10, 1, 16, 0, 0],
  [16, 1, 28, 0, 0],
  [26, 1, 44, 0, 0],
  [18, 2, 32, 0, 0],
  [24, 2, 43, 0, 0],
  [16, 4, 27, 0, 0],
  [18, 4, 31, 0, 0],
  [22, 2, 38, 2, 39],
  [22, 3, 36, 2, 37],
  [26, 4, 43, 1, 44],
  [30, 1, 50, 4, 51],
  [22, 6, 36, 2, 37],
];

const ALINHAMENTO = [
  [],
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
  [6, 30, 54],
  [6, 32, 58],
];

function multiplicar(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i -= 1) {
    z = (z << 1) ^ ((z >>> 7) * 0x11D);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xFF;
}

function divisorReedSolomon(grau) {
  const result = new Uint8Array(grau);
  result[grau - 1] = 1;
  let raiz = 1;
  for (let i = 0; i < grau; i += 1) {
    for (let j = 0; j < result.length; j += 1) {
      result[j] = multiplicar(result[j], raiz);
      if (j + 1 < result.length) result[j] ^= result[j + 1];
    }
    raiz = multiplicar(raiz, 0x02);
  }
  return result;
}

function restoReedSolomon(dados, divisor) {
  const result = new Uint8Array(divisor.length);
  for (const byte of dados) {
    const fator = byte ^ result[0];
    result.copyWithin(0, 1);
    result[result.length - 1] = 0;
    for (let i = 0; i < result.length; i += 1) {
      result[i] ^= multiplicar(divisor[i], fator);
    }
  }
  return result;
}

function capacidade(versao) {
  const [, blocos1, dados1, blocos2, dados2] = EC_M[versao];
  return blocos1 * dados1 + blocos2 * dados2;
}

function bitsContagem(versao) {
  return versao <= 9 ? 8 : 16;
}

function escolherVersao(quantidadeBytes) {
  for (let versao = 1; versao < EC_M.length; versao += 1) {
    const cabecalho = 4 + bitsContagem(versao);
    if (cabecalho + quantidadeBytes * 8 <= capacidade(versao) * 8) return versao;
  }
  throw new Error("Texto longo demais para o QR Code");
}

function bytesDoTexto(texto) {
  const bytes = [];
  for (let i = 0; i < texto.length; i += 1) {
    const codigo = texto.charCodeAt(i);
    if (codigo > 255) throw new Error("O QR Code em modo byte só aceita Latin-1");
    bytes.push(codigo);
  }
  return bytes;
}

function codificar(texto, versao) {
  const bytes = bytesDoTexto(texto);
  const total = capacidade(versao);
  const bits = [];
  const empurrar = (valor, quantidade) => {
    for (let i = quantidade - 1; i >= 0; i -= 1) bits.push((valor >>> i) & 1);
  };
  empurrar(0b0100, 4);
  empurrar(bytes.length, bitsContagem(versao));
  for (const byte of bytes) empurrar(byte, 8);
  const terminador = Math.min(4, total * 8 - bits.length);
  for (let i = 0; i < terminador; i += 1) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let valor = 0;
    for (let j = 0; j < 8; j += 1) valor = (valor << 1) | bits[i + j];
    codewords.push(valor);
  }
  for (let i = 0; codewords.length < total; i += 1) codewords.push(i % 2 === 0 ? 0xEC : 0x11);
  return codewords;
}

function intercalar(versao, codewords) {
  const [ec, blocos1, dados1, blocos2, dados2] = EC_M[versao];
  const divisor = divisorReedSolomon(ec);
  const dados = [];
  const correcoes = [];
  let offset = 0;
  const levar = (quantidade, tamanho) => {
    for (let i = 0; i < quantidade; i += 1) {
      const parte = codewords.slice(offset, offset + tamanho);
      offset += tamanho;
      dados.push(parte);
      correcoes.push(restoReedSolomon(parte, divisor));
    }
  };
  levar(blocos1, dados1);
  levar(blocos2, dados2);
  const saida = [];
  const maior = Math.max(dados1, dados2);
  for (let i = 0; i < maior; i += 1) {
    for (const bloco of dados) {
      if (i < bloco.length) saida.push(bloco[i]);
    }
  }
  for (let i = 0; i < ec; i += 1) {
    for (const bloco of correcoes) saida.push(bloco[i]);
  }
  return saida;
}

function bitsFormato(mascara) {
  const dado = mascara & 7;
  let resto = dado;
  for (let i = 0; i < 10; i += 1) {
    resto = (resto << 1) ^ (((resto >>> 9) & 1) * 0x537);
  }
  return ((dado << 10) | (resto & 0x3FF)) ^ 0x5412;
}

function bitsVersao(versao) {
  let resto = versao;
  for (let i = 0; i < 12; i += 1) {
    resto = (resto << 1) ^ (((resto >>> 11) & 1) * 0x1F25);
  }
  return ((versao << 12) | (resto & 0xFFF)) & 0x3FFFF;
}

function marcar(matriz, funcoes, linha, coluna, valor) {
  matriz[linha][coluna] = valor;
  funcoes[linha][coluna] = true;
}

function desenharLocalizador(matriz, funcoes, linha0, coluna0) {
  const tamanho = matriz.length;
  for (let linha = -1; linha <= 7; linha += 1) {
    for (let coluna = -1; coluna <= 7; coluna += 1) {
      const y = linha0 + linha;
      const x = coluna0 + coluna;
      if (y < 0 || x < 0 || y >= tamanho || x >= tamanho) continue;
      const borda = linha === -1 || linha === 7 || coluna === -1 || coluna === 7;
      const anel = linha === 0 || linha === 6 || coluna === 0 || coluna === 6;
      const nucleo = linha >= 2 && linha <= 4 && coluna >= 2 && coluna <= 4;
      marcar(matriz, funcoes, y, x, !borda && (anel || nucleo) ? 1 : 0);
    }
  }
}

function desenharAlinhamento(matriz, funcoes, cx, cy) {
  for (let linha = -2; linha <= 2; linha += 1) {
    for (let coluna = -2; coluna <= 2; coluna += 1) {
      if (funcoes[cy + linha]?.[cx + coluna]) return;
    }
  }
  for (let linha = -2; linha <= 2; linha += 1) {
    for (let coluna = -2; coluna <= 2; coluna += 1) {
      const distancia = Math.max(Math.abs(linha), Math.abs(coluna));
      marcar(matriz, funcoes, cy + linha, cx + coluna, distancia === 1 ? 0 : 1);
    }
  }
}

function reservarFormato(funcoes, tamanho) {
  const posicoes = [
    [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [7, 8], [8, 8],
    [8, 7], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  ];
  for (let i = 0; i < posicoes.length; i += 1) {
    funcoes[posicoes[i][0]][posicoes[i][1]] = true;
    if (i < 8) funcoes[8][tamanho - 1 - i] = true;
    else funcoes[tamanho - 15 + i][8] = true;
  }
}

function escreverFormato(matriz, mascara) {
  const bits = bitsFormato(mascara);
  const tamanho = matriz.length;
  const posicoes = [
    [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [7, 8], [8, 8],
    [8, 7], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  ];
  for (let i = 0; i < 15; i += 1) {
    const bit = (bits >>> i) & 1;
    const [linha, coluna] = posicoes[i];
    matriz[linha][coluna] = bit;
    if (i < 8) matriz[8][tamanho - 1 - i] = bit;
    else matriz[tamanho - 15 + i][8] = bit;
  }
}

function escreverVersao(matriz, funcoes, versao) {
  if (versao < 7) return;
  const bits = bitsVersao(versao);
  const tamanho = matriz.length;
  for (let i = 0; i < 18; i += 1) {
    const bit = (bits >>> i) & 1;
    const a = tamanho - 11 + (i % 3);
    const b = Math.floor(i / 3);
    marcar(matriz, funcoes, b, a, bit);
    marcar(matriz, funcoes, a, b, bit);
  }
}

function colocarDados(matriz, funcoes, codewords) {
  const tamanho = matriz.length;
  const bits = [];
  for (const byte of codewords) {
    for (let i = 7; i >= 0; i -= 1) bits.push((byte >>> i) & 1);
  }
  let indice = 0;
  let paraCima = true;
  for (let colunaBase = tamanho - 1; colunaBase > 0; colunaBase -= 2) {
    if (colunaBase === 6) colunaBase = 5;
    for (let passo = 0; passo < tamanho; passo += 1) {
      const linha = paraCima ? tamanho - 1 - passo : passo;
      for (let deslocamento = 0; deslocamento < 2; deslocamento += 1) {
        const coluna = colunaBase - deslocamento;
        if (funcoes[linha][coluna]) continue;
        matriz[linha][coluna] = indice < bits.length ? bits[indice] : 0;
        indice += 1;
      }
    }
    paraCima = !paraCima;
  }
}

function mascaraAtiva(linha, coluna, mascara) {
  switch (mascara) {
    case 0: return ((linha + coluna) & 1) === 0;
    case 1: return (linha & 1) === 0;
    case 2: return coluna % 3 === 0;
    case 3: return (linha + coluna) % 3 === 0;
    case 4: return (Math.floor(linha / 2) + Math.floor(coluna / 3)) % 2 === 0;
    case 5: return ((linha * coluna) % 2) + ((linha * coluna) % 3) === 0;
    case 6: return (((linha * coluna) % 2) + ((linha * coluna) % 3)) % 2 === 0;
    default: return (((linha + coluna) % 2) + ((linha * coluna) % 3)) % 2 === 0;
  }
}

function penalidade(matriz) {
  const tamanho = matriz.length;
  let pontos = 0;
  const correr = (ler) => {
    for (let i = 0; i < tamanho; i += 1) {
      let sequencia = 1;
      for (let j = 1; j < tamanho; j += 1) {
        if (ler(i, j) === ler(i, j - 1)) {
          sequencia += 1;
          if (sequencia === 5) pontos += 3;
          else if (sequencia > 5) pontos += 1;
        } else sequencia = 1;
      }
    }
  };
  correr((linha, coluna) => matriz[linha][coluna]);
  correr((coluna, linha) => matriz[linha][coluna]);
  for (let linha = 0; linha < tamanho - 1; linha += 1) {
    for (let coluna = 0; coluna < tamanho - 1; coluna += 1) {
      const valor = matriz[linha][coluna];
      if (
        valor === matriz[linha][coluna + 1]
        && valor === matriz[linha + 1][coluna]
        && valor === matriz[linha + 1][coluna + 1]
      ) pontos += 3;
    }
  }
  const procurar = (linha) => {
    const texto = linha.join("");
    for (let i = 0; i + 11 <= texto.length; i += 1) {
      const trecho = texto.slice(i, i + 11);
      if (trecho === "10111010000" || trecho === "00001011101") pontos += 40;
    }
  };
  for (const linha of matriz) procurar(linha);
  for (let coluna = 0; coluna < tamanho; coluna += 1) {
    const linha = [];
    for (let y = 0; y < tamanho; y += 1) linha.push(matriz[y][coluna]);
    procurar(linha);
  }
  let escuros = 0;
  for (const linha of matriz) {
    for (const valor of linha) if (valor) escuros += 1;
  }
  const percentual = (escuros * 100) / (tamanho * tamanho);
  pontos += Math.floor(Math.abs(percentual - 50) / 5) * 10;
  return pontos;
}

function montarMatriz(texto) {
  const bytes = bytesDoTexto(texto);
  const versao = escolherVersao(bytes.length);
  const tamanho = 21 + (versao - 1) * 4;
  const matriz = Array.from({ length: tamanho }, () => Array(tamanho).fill(0));
  const funcoes = Array.from({ length: tamanho }, () => Array(tamanho).fill(false));

  desenharLocalizador(matriz, funcoes, 0, 0);
  desenharLocalizador(matriz, funcoes, 0, tamanho - 7);
  desenharLocalizador(matriz, funcoes, tamanho - 7, 0);
  const centros = ALINHAMENTO[versao] || [];
  for (const cy of centros) {
    for (const cx of centros) desenharAlinhamento(matriz, funcoes, cx, cy);
  }
  for (let i = 0; i < tamanho; i += 1) {
    if (!funcoes[6][i]) marcar(matriz, funcoes, 6, i, i % 2 === 0 ? 1 : 0);
    if (!funcoes[i][6]) marcar(matriz, funcoes, i, 6, i % 2 === 0 ? 1 : 0);
  }
  marcar(matriz, funcoes, versao * 4 + 9, 8, 1);
  reservarFormato(funcoes, tamanho);
  escreverVersao(matriz, funcoes, versao);
  colocarDados(matriz, funcoes, intercalar(versao, codificar(texto, versao)));

  let melhor = null;
  for (let mascara = 0; mascara < 8; mascara += 1) {
    const candidata = matriz.map((linha) => linha.slice());
    for (let linha = 0; linha < tamanho; linha += 1) {
      for (let coluna = 0; coluna < tamanho; coluna += 1) {
        if (!funcoes[linha][coluna] && mascaraAtiva(linha, coluna, mascara)) {
          candidata[linha][coluna] ^= 1;
        }
      }
    }
    escreverFormato(candidata, mascara);
    const pontos = penalidade(candidata);
    if (!melhor || pontos < melhor.pontos) melhor = { matriz: candidata, pontos, mascara };
  }
  return melhor.matriz;
}

export function matrizDoQr(texto) {
  return montarMatriz(String(texto));
}

export function gerarQrSvg(texto, { margem = 4 } = {}) {
  const matriz = montarMatriz(String(texto));
  const tamanho = matriz.length;
  const total = tamanho + margem * 2;
  let caminho = "";
  for (let linha = 0; linha < tamanho; linha += 1) {
    for (let coluna = 0; coluna < tamanho; coluna += 1) {
      if (!matriz[linha][coluna]) continue;
      caminho += `M${coluna + margem} ${linha + margem}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#ffffff"/><path fill="#000000" d="${caminho}"/></svg>`;
}
