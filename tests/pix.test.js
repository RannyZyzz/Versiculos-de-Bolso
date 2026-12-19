import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { CHAVE_PIX, CIDADE_PIX, GUI_PIX, NOME_PIX, crc16Ccitt, montarBrCode } from "../js/pix.js";
import { gerarQrSvg, matrizDoQr } from "../js/qrcode.js";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");

const EXEMPLO_BCB =
  "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D";

function crc16Tabela(texto) {
  const tabela = [];
  for (let n = 0; n < 256; n += 1) {
    let crc = n << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
    }
    tabela.push(crc);
  }
  let crc = 0xFFFF;
  for (let i = 0; i < texto.length; i += 1) {
    const indice = ((crc >>> 8) ^ texto.charCodeAt(i)) & 0xFF;
    crc = ((crc << 8) ^ tabela[indice]) & 0xFFFF;
  }
  return crc;
}

function camposEmv(payload) {
  const campos = new Map();
  let i = 0;
  while (i < payload.length) {
    assert.ok(i + 4 <= payload.length, "TLV truncado");
    const id = payload.slice(i, i + 2);
    const tamanho = Number(payload.slice(i + 2, i + 4));
    assert.match(id, /^\d{2}$/);
    assert.equal(Number.isInteger(tamanho), true);
    const valor = payload.slice(i + 4, i + 4 + tamanho);
    assert.equal(valor.length, tamanho, `campo ${id}`);
    assert.equal(campos.has(id), false, id);
    campos.set(id, valor);
    i += 4 + tamanho;
  }
  return campos;
}

describe("BR Code Pix", () => {
  it("confere o CRC16-CCITT com o vetor clássico e com o exemplo do Banco Central", () => {
    assert.equal(crc16Ccitt("123456789"), 0x29B1);
    assert.equal(crc16Tabela("123456789"), 0x29B1);
    assert.equal(crc16Ccitt(EXEMPLO_BCB.slice(0, -4)), 0x1D3D);
    assert.equal(crc16Tabela(EXEMPLO_BCB.slice(0, -4)), 0x1D3D);
    assert.equal(
      montarBrCode({
        chave: "123e4567-e12b-12d1-a456-426655440000",
        nome: "Fulano de Tal",
        cidade: "BRASILIA",
      }),
      EXEMPLO_BCB,
    );
  });

  it("monta o copia e cola de valor livre e confere o CRC com uma implementação independente", () => {
    const br = montarBrCode();
    const campos = camposEmv(br);
    assert.deepEqual(
      [...campos.keys()],
      ["00", "26", "52", "53", "58", "59", "60", "62", "63"],
    );
    assert.equal(campos.get("00"), "01");
    assert.equal(campos.get("26"), `0014${GUI_PIX}0136${CHAVE_PIX}`);
    assert.equal(campos.get("52"), "0000");
    assert.equal(campos.get("53"), "986");
    assert.equal(campos.get("58"), "BR");
    assert.equal(campos.get("59"), NOME_PIX);
    assert.equal(campos.get("60"), CIDADE_PIX);
    assert.equal(campos.get("62"), "0503***");
    assert.equal(campos.has("54"), false);
    assert.match(br, /53039865802BR/);
    assert.equal(br.startsWith("000201"), true);
    assert.equal(br.includes("0014br.gov.bcb.pix"), true);
    assert.equal(br.includes(`0136${CHAVE_PIX}`), true);
    assert.equal(br.includes("52040000"), true);
    assert.equal(br.includes("5912RANNIER REIS"), true);
    assert.equal(br.includes("6006BRASIL"), true);
    assert.equal(br.includes("62070503***"), true);
    const crcInformado = campos.get("63");
    assert.match(crcInformado, /^[0-9A-F]{4}$/);
    assert.equal(crc16Tabela(br.slice(0, -4)), Number.parseInt(crcInformado, 16));
    assert.equal(crc16Ccitt(br.slice(0, -4)), crc16Tabela(br.slice(0, -4)));
    assert.equal(NOME_PIX, "RANNIER REIS");
    assert.equal(CIDADE_PIX, "BRASIL");
  });

  it("não aceita acento no nome, que quebraria o campo 59", () => {
    assert.throws(() => montarBrCode({ nome: "Ranniêr Reis" }), /ASCII/);
  });
});

describe("QR Code local", () => {
  it("gera um SVG autónomo, com quiet zone branca, a partir do BR Code", () => {
    const br = montarBrCode();
    const matriz = matrizDoQr(br);
    assert.equal(matriz.length, 49);
    assert.equal(matriz.every((linha) => linha.length === 49), true);
    assert.equal(matriz[0].slice(0, 7).join(""), "1111111");
    assert.equal(matriz[1].slice(0, 7).join(""), "1000001");
    assert.equal(matriz[6].slice(0, 7).join(""), "1111111");
    const svg = gerarQrSvg(br);
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 57 57"/);
    assert.match(svg, /<rect width="57" height="57" fill="#ffffff"/);
    assert.match(svg, /fill="#000000"/);
    assert.equal(/qrserver|chart\.googleapis|api\.qr|goqr\.me/i.test(svg), false);
    assert.equal(svg.includes(br), false);
  });
});

describe("apoio na página", () => {
  it("expõe o modal acessível, a chave e os botões de copiar", () => {
    assert.match(html, /id="dialogo-apoio"/);
    assert.match(html, /role="dialog"/);
    assert.match(html, /aria-modal="true"/);
    assert.match(html, /id="abrir-apoio"/);
    assert.match(html, /Apoiar com Pix/);
    assert.match(html, /O Versículos de Bolso é 100% gratuito e sem anúncios\. Se ele abençoa ou ajuda o seu dia, você pode apoiar o projeto com qualquer valor via Pix:/);
    assert.match(html, /Copiar Pix Copia e Cola/);
    assert.match(html, /Copiar chave aleatória/);
    assert.match(html, new RegExp(`<code[^>]*>${CHAVE_PIX}</code>`));
    assert.match(sw, /versiculos-de-bolso-v2/);
    assert.match(sw, /"\.\/js\/pix\.js"/);
    assert.match(sw, /"\.\/js\/qrcode\.js"/);
  });
});
