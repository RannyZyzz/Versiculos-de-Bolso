import { hashTexto } from "./books.js";
import { limparTexto } from "./format.js";

export const COLECAO_OFFLINE = [
  {
      bookId: "GEN",
      bookName: "Gênesis",
      chapter: 1,
      verse: 1,
      textos: {
        arc1911: {
          text: "No principio creou Deus os céus e a terra.",
          reference: "Gênesis 1:1"
        },
        bpm: {
          text: "No princípio, Deus criou os céus e a terra.",
          reference: "Gênesis 1:1"
        }
      }
    },
  {
      bookId: "PSA",
      bookName: "Salmos",
      chapter: 23,
      verse: 1,
      textos: {
        arc1911: {
          text: "O Senhor é o meu pastor, nada me faltará.",
          reference: "Salmos 23:1"
        },
        bpm: {
          text: "O SENHOR é o meu pastor; nada me faltará.",
          reference: "Salmos 23:1"
        }
      }
    },
  {
      bookId: "PSA",
      bookName: "Salmos",
      chapter: 46,
      verse: 1,
      textos: {
        arc1911: {
          text: "Deus é o nosso refugio e fortaleza, soccorro bem presente na angustia.",
          reference: "Salmos 46:1"
        },
        bpm: {
          text: "Deus é o nosso refúgio e fortaleza, socorro bem presente na angústia.",
          reference: "Salmos 46:1"
        }
      }
    },
  {
      bookId: "PSA",
      bookName: "Salmos",
      chapter: 119,
      verse: 105,
      textos: {
        arc1911: {
          text: "A tua palavra é uma lampada para os meus pés e uma luz para o meu caminho.",
          reference: "Salmos 119:105"
        },
        bpm: {
          text: "A tua palavra é lâmpada para os meus pés, e luz para o meu caminho.",
          reference: "Salmos 119:105"
        }
      }
    },
  {
      bookId: "PRO",
      bookName: "Provérbios",
      chapter: 3,
      verse: 5,
      textos: {
        arc1911: {
          text: "Confia no Senhor com todo o teu coração, e não te estribes no teu proprio entendimento.",
          reference: "Provérbios 3:5"
        },
        bpm: {
          text: "Confie no SENHOR de todo o seu coração, e não se apoie no seu próprio entendimento.",
          reference: "Provérbios 3:5"
        }
      }
    },
  {
      bookId: "ISA",
      bookName: "Isaías",
      chapter: 41,
      verse: 10,
      textos: {
        arc1911: {
          text: "Não temas, porque eu estou comtigo; não te assombres, porque eu sou teu Deus: eu te esforço, e te ajudo, e te sustento com a dextra da minha justiça.",
          reference: "Isaías 41:10"
        },
        bpm: {
          text: "Não tenha medo, pois eu estou com você. Não se apavore, pois eu sou o seu Deus. Eu o fortalecerei. Sim, eu o ajudarei. Sim, eu o sustentarei com a destra da minha justiça.",
          reference: "Isaías 41:10"
        }
      }
    },
  {
      bookId: "JER",
      bookName: "Jeremias",
      chapter: 29,
      verse: 11,
      textos: {
        arc1911: {
          text: "Porque eu bem sei os pensamentos que eu penso de vós, diz o Senhor; pensamentos de paz, e não de mal, para vos dar o fim que esperaes.",
          reference: "Jeremias 29:11"
        },
        bpm: {
          text: "Pois eu sei os pensamentos que tenho a respeito de vocês”, diz o SENHOR, “pensamentos de paz, e não de mal, para dar a vocês esperança e um futuro.",
          reference: "Jeremias 29:11"
        }
      }
    },
  {
      bookId: "MIC",
      bookName: "Miquéias",
      chapter: 6,
      verse: 8,
      textos: {
        arc1911: {
          text: "Elle te declarou, ó homem, o que é bom; e que é o que o Senhor pede de ti, senão que pratiques a justiça, e ames a beneficencia, e andes humildemente com o teu Deus?",
          reference: "Miquéias 6:8"
        },
        bpm: {
          text: "Ele mostrou a você, ó homem, o que é bom. O que o SENHOR exige de você, senão praticar a justiça, amar a misericórdia e andar humildemente com seu Deus?",
          reference: "Miquéias 6:8"
        }
      }
    },
  {
      bookId: "JOS",
      bookName: "Josué",
      chapter: 1,
      verse: 9,
      textos: {
        arc1911: {
          text: "Não t’o mandei eu? esforça-te, e tem bom animo; não pasmes, nem te espantes: porque o Senhor teu Deus é comtigo, por onde quer que andares.",
          reference: "Josué 1:9"
        },
        bpm: {
          text: "Eu não lhe ordenei? Seja forte e corajoso. Não tenha medo. Não se apavore, pois o SENHOR, seu Deus, está com você por onde quer que você andar.”",
          reference: "Josué 1:9"
        }
      }
    },
  {
      bookId: "MAT",
      bookName: "Mateus",
      chapter: 11,
      verse: 28,
      textos: {
        arc1911: {
          text: "Vinde a mim, todos os que estaes cançados e opprimidos, e eu vos alliviarei.",
          reference: "Mateus 11:28"
        },
        bpm: {
          text: "“Venham a mim, todos vocês que estão cansados e sobrecarregados, e eu lhes darei descanso.",
          reference: "Mateus 11:28"
        }
      }
    },
  {
      bookId: "JHN",
      bookName: "João",
      chapter: 3,
      verse: 16,
      textos: {
        arc1911: {
          text: "Porque Deus amou o mundo de tal maneira, que deu o seu Filho unigenito, para que todo aquelle que n’elle crê não pereça, mas tenha a vida eterna.",
          reference: "João 3:16"
        },
        bpm: {
          text: "Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.",
          reference: "João 3:16"
        }
      }
    },
  {
      bookId: "JHN",
      bookName: "João",
      chapter: 14,
      verse: 6,
      textos: {
        arc1911: {
          text: "Disse-lhe Jesus: Eu sou o caminho, e a verdade e a vida. Ninguem vem ao Pae, senão por mim.",
          reference: "João 14:6"
        },
        bpm: {
          text: "Jesus lhe disse: “Eu sou o caminho, a verdade e a vida. Ninguém vem ao Pai, a não ser por mim.",
          reference: "João 14:6"
        }
      }
    },
  {
      bookId: "ROM",
      bookName: "Romanos",
      chapter: 8,
      verse: 28,
      textos: {
        arc1911: {
          text: "E sabemos que todas as coisas contribuem juntamente para o bem d’aquelles que amam a Deus, d’aquelles que são chamados por seu decreto.",
          reference: "Romanos 8:28"
        },
        bpm: {
          text: "Sabemos que todas as coisas cooperam para o bem daqueles que amam a Deus, daqueles que são chamados segundo o seu propósito.",
          reference: "Romanos 8:28"
        }
      }
    },
  {
      bookId: "ROM",
      bookName: "Romanos",
      chapter: 15,
      verse: 13,
      textos: {
        arc1911: {
          text: "Ora o Deus de esperança vos encha de todo o gozo e paz na fé, para que abundeis em esperança pela virtude do Espirito Sancto.",
          reference: "Romanos 15:13"
        },
        bpm: {
          text: "Ora, que o Deus da esperança os encha de toda alegria e paz ao crerem, para que vocês transbordem de esperança no poder do Espírito Santo.",
          reference: "Romanos 15:13"
        }
      }
    },
  {
      bookId: "1CO",
      bookName: "1 Coríntios",
      chapter: 13,
      verse: 13,
      textos: {
        arc1911: {
          text: "Agora, pois, permanecem estas tres: a fé, a esperança e a caridade; porém a maior d’estas é a caridade.",
          reference: "1 Coríntios 13:13"
        },
        bpm: {
          text: "Mas agora permanecem a fé, a esperança e o amor—estes três. O maior destes é o amor.",
          reference: "1 Coríntios 13:13"
        }
      }
    },
  {
      bookId: "PHP",
      bookName: "Filipenses",
      chapter: 4,
      verse: 13,
      textos: {
        arc1911: {
          text: "Posso todas as coisas n’aquelle que me fortalece.",
          reference: "Filipenses 4:13"
        },
        bpm: {
          text: "Posso todas as coisas por meio de Cristo que me fortalece.",
          reference: "Filipenses 4:13"
        }
      }
    },
  {
      bookId: "PHP",
      bookName: "Filipenses",
      chapter: 4,
      verse: 6,
      textos: {
        arc1911: {
          text: "De nada estejaes solicitos: antes as vossas petições sejam em tudo conhecidas diante de Deus pela oração e supplicas com acção de graças.",
          reference: "Filipenses 4:6"
        },
        bpm: {
          text: "Não andem ansiosos por coisa alguma, mas, em tudo, pela oração e súplica com ações de graças, apresentem seus pedidos a Deus.",
          reference: "Filipenses 4:6"
        }
      }
    },
  {
      bookId: "HEB",
      bookName: "Hebreus",
      chapter: 11,
      verse: 1,
      textos: {
        arc1911: {
          text: "Ora, a fé é o firme fundamento das coisas que se esperam, e a prova das coisas que se não vêem.",
          reference: "Hebreus 11:1"
        },
        bpm: {
          text: "Ora, a fé é a certeza daquilo que esperamos, a prova das coisas que não se veem.",
          reference: "Hebreus 11:1"
        }
      }
    },
  {
      bookId: "REV",
      bookName: "Apocalipse",
      chapter: 21,
      verse: 4,
      textos: {
        arc1911: {
          text: "E Deus alimpará de seus olhos toda a lagrima; e não haverá mais morte, nem pranto, nem clamor, nem dôr; porque já as primeiras coisas são passadas.",
          reference: "Apocalipse 21:4"
        },
        bpm: {
          text: "Ele enxugará dos seus olhos toda lágrima. Não haverá mais morte; nem haverá mais pranto, nem lamento, nem dor. As primeiras coisas já passaram.”",
          reference: "Apocalipse 21:4"
        }
      }
    }
];

const NOMES_TRADUCAO = {
  arc1911: "Almeida Revista e Corrigida (Lisboa, 1911)",
  bpm: "Bíblia Portuguesa Mundial",
};

export function escolherOffline({ bookId, chapter, verse, translation = "arc1911" } = {}) {
  const traducao = translation === "bpm" ? "bpm" : "arc1911";
  const exato = COLECAO_OFFLINE.find(
    (item) => item.bookId === bookId && item.chapter === chapter && item.verse === verse,
  );
  const indice = hashTexto(`${bookId}:${chapter}:${verse}:${traducao}`) % COLECAO_OFFLINE.length;
  const item = exato || COLECAO_OFFLINE[indice];
  const texto = item.textos[traducao];
  return {
    text: limparTexto(texto.text),
    reference: texto.reference,
    bookId: item.bookId,
    bookName: item.bookName,
    chapter: item.chapter,
    verse: item.verse,
    translationId: traducao,
    translationName: NOMES_TRADUCAO[traducao],
    fonte: "offline",
  };
}
