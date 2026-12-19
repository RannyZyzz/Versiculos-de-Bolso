export const CHAVE_PIX = "1f19360f-b759-45f4-b6b6-bead3507327c";
export const NOME_PIX = "RANNIER REIS";
export const CIDADE_PIX = "BRASIL";
export const GUI_PIX = "br.gov.bcb.pix";

function exigirAscii(valor, rotulo) {
  const texto = String(valor ?? "");
  if (!texto || [...texto].some((caractere) => {
    const codigo = caractere.charCodeAt(0);
    return codigo < 32 || codigo > 126;
  })) {
    throw new Error(`${rotulo} precisa ser ASCII imprimível, sem acento`);
  }
  return texto;
}

function campo(id, valor) {
  if (valor.length > 99) throw new Error(`Campo ${id} excede 99 caracteres`);
  return `${id}${String(valor.length).padStart(2, "0")}${valor}`;
}

export function crc16Ccitt(texto) {
  let crc = 0xFFFF;
  for (let i = 0; i < texto.length; i += 1) {
    crc ^= texto.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if (crc & 0x8000) crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
      else crc = (crc << 1) & 0xFFFF;
    }
  }
  return crc & 0xFFFF;
}

export function montarBrCode({
  chave = CHAVE_PIX,
  nome = NOME_PIX,
  cidade = CIDADE_PIX,
} = {}) {
  const chaveAscii = exigirAscii(chave, "Chave Pix");
  const nomeAscii = exigirAscii(nome, "Nome do recebedor");
  const cidadeAscii = exigirAscii(cidade, "Cidade");
  if (nomeAscii.length > 25) throw new Error("Nome do recebedor aceita no máximo 25 caracteres");
  if (cidadeAscii.length > 15) throw new Error("Cidade aceita no máximo 15 caracteres");

  const conta = campo("26", campo("00", GUI_PIX) + campo("01", chaveAscii));
  const semCrc = [
    campo("00", "01"),
    conta,
    campo("52", "0000"),
    campo("53", "986"),
    campo("58", "BR"),
    campo("59", nomeAscii),
    campo("60", cidadeAscii),
    campo("62", campo("05", "***")),
    "6304",
  ].join("");

  const crc = crc16Ccitt(semCrc).toString(16).toUpperCase().padStart(4, "0");
  return semCrc + crc;
}
