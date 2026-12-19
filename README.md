# Versículos de Bolso

Um versículo bíblico por vez, no bolso. Vitrine em **JavaScript puro** (ES Modules, sem framework) com PWA instalável, leitura offline e duas traduções em domínio público.

**Demo:** [https://rannyzyzz.github.io/Versiculos-de-Bolso/](https://rannyzyzz.github.io/Versiculos-de-Bolso/)

## Funcionalidades

- **Versículo do Dia**, estável para a data local do aparelho, e modo **Aleatório**.
- Filtro por testamento (Todos, Antigo, Novo) e por livro, nos 66 livros do cânon protestante.
- Seletor de tradução: **ARC 1911** (padrão) e **BPM**.
- Busca assíncrona, com estado de carregamento, até 3 tentativas e coleção embutida para funcionar offline.
- Favoritos no `localStorage`, com gaveta para reler e filtrar.
- Copiar o texto formatado, compartilhar pela Web Share API, abrir no WhatsApp e gerar um **card PNG** (Canvas) para Stories.
- Tema claro/escuro, seguindo `prefers-color-scheme` na primeira visita e lembrando a escolha.
- PWA: `manifest.webmanifest`, ícones e service worker com cache do app.
- Apoio opcional via **Pix** (valor livre), com QR Code gerado no aparelho e Pix Copia e Cola.

O botão **Novo versículo** nunca recarrega a página.

## Traduções

Os textos exibidos são de domínio público e não são relicenciados pela MIT deste repositório.

| Sigla | Tradução | Licença |
| --- | --- | --- |
| ARC 1911 | Almeida Revista e Corrigida, Lisboa, 1911 | Domínio público |
| BPM | Bíblia Portuguesa Mundial | Domínio público |

A consulta usa a [bible-api.com](https://bible-api.com/), com os identificadores `arc1911` e `bpm` e os IDs dos livros (`GEN`, `JHN`, `OBA` e os demais 63). O antigo parâmetro `translation=almeida` foi removido pela API e não é mais usado.

## Como rodar localmente

É preciso um servidor HTTP. Módulos ES e o service worker não funcionam abrindo o arquivo direto no navegador.

```bash
git clone https://github.com/RannyZyzz/Versiculos-de-Bolso.git
cd Versiculos-de-Bolso
python3 -m http.server 4173
```

Abra [http://127.0.0.1:4173](http://127.0.0.1:4173).

Node.js 20 ou superior só é necessário para os testes:

```bash
node --test
```

Para conferir as chamadas reais na API (os 66 livros, em `arc1911` e `bpm`):

```bash
node scripts/verificar-api.mjs
```

Os ícones PNG podem ser recriados com `python3 scripts/gerar-icones.py` (Pillow).

## Estrutura

```text
index.html              página, SEO e shell do app
css/styles.css          visual responsivo
js/books.js             catálogo dos 66 livros
js/api.js               uma função de busca, com tentativas
js/offline.js           coleção embutida em domínio público
js/day.js               versículo do dia
js/favorites.js         favoritos
js/theme.js             tema
js/card.js              card em PNG
js/pix.js               BR Code Pix e CRC16
js/qrcode.js            QR Code em SVG, sem rede
js/app.js               interface
sw.js                   cache do app e fallback offline
manifest.webmanifest    instalação
```

## Apoio

O Versículos de Bolso é gratuito e sem anúncios. Se ele abençoa ou ajuda o seu dia, o botão **Apoiar com Pix** — no topo e no rodapé — abre um QR Code e o Pix Copia e Cola de valor livre. Tudo é gerado no próprio aparelho, sem serviço externo, e continua disponível offline.

## Licença

O código é [MIT](LICENSE), Copyright (c) 2026 Ranniêr Reis.
