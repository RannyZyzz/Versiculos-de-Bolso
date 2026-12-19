"""Gera os PNGs do PWA a partir de uma marca simples de livro aberto."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parents[1]
ICONS = RAIZ / "icons"
SERIF = "/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf"
SERIF_REGULAR = "/usr/share/fonts/truetype/noto/NotoSerif-Regular.ttf"
SANS = "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"
VINHO = (140, 61, 47, 255)
CREME = (246, 240, 230, 255)
PAPEL = (243, 228, 210, 255)
OURO = (231, 177, 90, 255)
TINTA = (30, 26, 22, 255)


def livro(draw, caixa, tinta=VINHO):
    x0, y0, x1, y1 = caixa
    meio = (x0 + x1) / 2
    largura = x1 - x0
    altura = y1 - y0
    draw.polygon([(x0, y0), (meio - largura * 0.015, y0 + altura * 0.08), (meio - largura * 0.015, y1), (x0, y1 - altura * 0.06)], fill=CREME)
    draw.polygon([(x1, y0), (meio + largura * 0.015, y0 + altura * 0.08), (meio + largura * 0.015, y1), (x1, y1 - altura * 0.06)], fill=PAPEL)
    draw.line([(meio, y0 + altura * 0.08), (meio, y1)], fill=tinta, width=max(2, int(largura * 0.02)))


def icone(tamanho, margem):
    imagem = Image.new("RGBA", (tamanho, tamanho), VINHO)
    draw = ImageDraw.Draw(imagem)
    livro(draw, (margem, margem, tamanho - margem, tamanho - int(margem * 1.15)))
    return imagem


def og():
    imagem = Image.new("RGB", (1200, 630), (243, 239, 230))
    draw = ImageDraw.Draw(imagem)
    draw.rounded_rectangle((48, 48, 1152, 582), radius=36, fill=(255, 250, 243), outline=(227, 213, 196), width=3)
    draw.rounded_rectangle((88, 96, 250, 258), radius=28, fill=VINHO)
    livro(draw, (118, 124, 220, 230))
    titulo = ImageFont.truetype(SERIF, 78)
    sub = ImageFont.truetype(SERIF_REGULAR, 36)
    nota = ImageFont.truetype(SANS, 28)
    draw.text((290, 150), "Versículos de Bolso", font=titulo, fill=TINTA)
    draw.text((290, 260), "Um versículo por vez, em domínio público.", font=sub, fill=(92, 83, 72))
    draw.text((290, 430), "ARC 1911  ·  Bíblia Portuguesa Mundial", font=nota, fill=VINHO)
    draw.line((290, 400, 470, 400), fill=OURO, width=4)
    return imagem


def main():
    ICONS.mkdir(exist_ok=True)
    icone(192, 28).save(ICONS / "icon-192.png")
    icone(512, 72).save(ICONS / "icon-512.png")
    icone(512, 108).save(ICONS / "icon-maskable-512.png")
    og().save(ICONS / "og.png", quality=95)
    print("ícones gerados")


if __name__ == "__main__":
    main()
