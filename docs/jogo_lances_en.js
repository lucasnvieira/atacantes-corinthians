/* Camisa 9: elenco e roteiro dos dez lances. Tempo em segundos, com 0 no toque do atacante; x para a direita de quem ataca, z = distância até a linha do gol.
   Nomes e sequência saem das fontes citadas em Regras.HIST. Posições exatas são reconstrução aproximada. */
const Lances = (() => {
  const { lim, mix } = Num,
    R = 0.11,
    PI2 = Math.PI * 2,
    volta = (d) => ((((d + Math.PI) % PI2) + PI2) % PI2) - Math.PI,
    suave = (t) => {
      t = lim(t, 0, 1);
      return t * t * (3 - 2 * t);
    };
  /* jogador: [nome, time (c = Corinthians, r = rival), número, aparência, trilha [[t,x,z]...], ações [[t do toque, movimento, espelhado, extra]...]]
   aparência: pele 0 a 4, cabelo (c curto, r raspado, l longo, k cachos, j juba (David Luiz), t topete, b careca), altura em cm */
  const DADOS = [
    /* Luizão 2001: lido no vídeo do gol */ {
      kit: 'santos',
      gol: ['Rafael', '#22304f', '1c186'],
      golpe: 'chute',
      esp: 1,
      ini: -5,
      fala: [
        [-5, 'Kléber moves down the left'],
        [-3.9, 'Cross by Kléber'],
        [-1.9, 'Luizão controls it on the right of the area'],
        [-0.9, 'He cuts inside and beats Galván'],
      ],
      estrela: [
        [-5, 9.6, 14.6],
        [-3.4, 9.8, 12.6],
        [-2, 8.9, 10.5],
        [-1.3, 8.2, 10],
        [-0.65, 6.6, 11],
      ],
      bola: [
        [-5, 'Kléber'],
        [-3.9, 'Kléber'],
        [-2, '*', 4.6],
        [-0.3, '*'],
      ],
      el: [
        [
          'Kléber',
          'c',
          6,
          '2c178',
          [
            [-5, -23, 25],
            [-3.9, -22.6, 17.6],
            [-2.8, -21, 15.6],
            [1, -15, 14],
          ],
          [[-3.9, 'cruza', 1]],
        ],
        [
          'Ewerthon',
          'c',
          19,
          '3c173',
          [
            [-5, -3, 15],
            [-2.4, -1, 9.4],
            [-0.6, 0.2, 8.6],
            [1, 0.4, 6],
          ],
        ],
        [
          'Marcelinho',
          'c',
          7,
          '1c168',
          [
            [-5, -2, 30],
            [-2, -1.6, 23],
            [1.2, -1.4, 19],
          ],
        ],
        [
          'Ricardinho',
          'c',
          11,
          '1c176',
          [
            [-5, -11, 29],
            [-1, -7, 20],
            [1, -6, 17],
          ],
        ],
        [
          'Galván',
          'r',
          4,
          '1l184',
          [
            [-5, 6.4, 19],
            [-3.8, 7.6, 13.4],
            [-2.9, 8, 10],
            [-1.7, 7.4, 9],
            [-1, 6.2, 9.4],
            [-0.5, 5.8, 10.2],
            [0.2, 7, 10.9],
            [0.8, 7.6, 11],
          ],
          [[-0.62, 'estica', 0]],
        ],
        [
          'André Luís',
          'r',
          5,
          '2r188',
          [
            [-5, -1.4, 18.4],
            [-3.6, 0.8, 12.4],
            [-2.4, 3, 8.8],
            [-0.8, 3.2, 8.4],
            [0, 3.4, 9],
            [0.6, 3.2, 9],
          ],
          [[0.12, 'estical', 1]],
        ],
        [
          'Russo',
          'r',
          2,
          '2c176',
          [
            [-5, -19, 20],
            [-3.8, -20.4, 15.6],
            [-1, -14, 11],
            [0.6, -9, 10],
          ],
          [[-3.8, 'estica', 0]],
        ],
        [
          'Léo',
          'r',
          3,
          '1c174',
          [
            [-5, 13.6, 23],
            [-3.4, 12.4, 15],
            [-2.2, 11, 10.8],
            [-1, 9.6, 9.6],
            [0.6, 8, 8.8],
          ],
        ],
        [
          'Renato',
          'r',
          8,
          '2c178',
          [
            [-5, 1.4, 33],
            [-3, 3, 24],
            [-1.4, 4.6, 17.4],
            [0.6, 4.4, 15],
          ],
        ],
      ],
    },
    /* Tévez 2005: lido no vídeo do gol */ {
      kit: 'palmeiras',
      gol: ['Marcos', '#1d2536', '1b193'],
      golpe: 'chute',
      cena: 1,
      tv: -1,
      el: [
        [
          'Nilmar',
          'c',
          9,
          '2c180',
          [
            [0, -6, 56],
            [2.4, -4.4, 43],
            [5, -2.4, 24],
            [7, -1.6, 11],
          ],
        ],
        [
          'Fabrício',
          'c',
          29,
          '2c182',
          [
            [0, 2, 62],
            [3, 1, 46],
            [7, 1, 24],
          ],
        ],
        [
          'Number 8',
          'r',
          8,
          '1c178',
          [
            [0, -16, 56],
            [2.4, -16.4, 44],
            [5, -13, 26],
            [7, -10, 15],
          ],
        ],
        [
          'Number 6',
          'r',
          6,
          '2c180',
          [
            [0, 4, 50],
            [3, 2.6, 34],
            [5, 1.4, 17],
            [7, 0.4, 8.6],
          ],
        ],
      ],
      zaga: [
        ['Number 3', 3, '0r186'],
        ['Gamarra', 4, '2c178'],
      ],
    },
    /* Herrera 2008: lido no vídeo do gol */ {
      kit: 'sport',
      gol: ['Magrão', '#2c6e4a', '3r189'],
      golpe: 'chute',
      esp: 1,
      cai: 1,
      lento: 0.8,
      passe: { s: -1.47, txt: 'The pass is yours', k: 0.7 },
      ini: -6.4,
      fala: [
        [-6.4, 'Counter-attack down the left'],
        [-3.1, 'André Santos reaches the area'],
        [-2.3, 'Ball to the middle'],
        [-1.4, 'The ball goes all the way across to Herrera'],
      ],
      estrela: [
        [-6.4, 8.6, 48],
        [-4.4, 8.4, 35.6],
        [-2.6, 8.2, 23],
        [-1.5, 7.9, 15.4],
        [-0.7, 7, 11.8],
      ],
      bola: [
        [-6.4, 'André Santos'],
        [-2.8, 'André Santos'],
        [-2.1, 'Diogo Rincón'],
        [-1.45, 'Diogo Rincón'],
        [0, '*', 0.05],
      ],
      el: [
        [
          'André Santos',
          'c',
          27,
          '2c181',
          [
            [-6.4, -21, 46],
            [-4.4, -18.6, 32],
            [-2.8, -13.4, 18],
            [-1.8, -11.4, 13.8],
            [0, -8.8, 10.4],
            [1, -7.6, 8.4],
          ],
          [[-2.8, 'passes', 0]],
        ],
        [
          'Diogo Rincón',
          'c',
          10,
          '3r187',
          [
            [-6.4, -5, 45],
            [-4.4, -5.6, 33],
            [-2.8, -6, 20],
            [-2.1, -4.8, 15.6],
            [-1.45, -2.6, 12.6],
            [0, -1.2, 9.4],
            [1, -0.8, 7.4],
          ],
          [[-1.45, 'passe', 0]],
        ],
        [
          'Dentinho',
          'c',
          31,
          '2t178',
          [
            [-6.4, -13, 42],
            [-4.4, -11.6, 32],
            [-2.6, -9.6, 20],
            [-1, -6.6, 13.6],
            [0.4, -5, 10],
            [1, -4.4, 9],
          ],
        ],
        [
          'Alessandro',
          'c',
          5,
          '1c176',
          [
            [-6.4, 10, 58],
            [-3, 8.4, 35],
            [0, 6.4, 17],
            [1, 6.4, 14.6],
          ],
        ],
        [
          'Defender',
          'r',
          3,
          '3r186',
          [
            [-6.4, -7, 34],
            [-4.4, -7.4, 25],
            [-2.8, -7, 14.6],
            [-1.4, -5.4, 9.4],
            [0, -3.8, 6.6],
            [0.8, -3.2, 5.4],
          ],
        ],
        [
          'Defender 2',
          'r',
          4,
          '2c185',
          [
            [-6.4, -13, 44],
            [-3.4, -13.4, 25],
            [-1.8, -9.6, 15.6],
            [0, -6.8, 10.6],
            [0.8, -6, 9.4],
          ],
        ],
        [
          'Full-back',
          'r',
          5,
          '2c180',
          [
            [-6.4, 4, 42],
            [-2.8, 1.6, 21.4],
            [-1.2, 3.2, 14.2],
            [-0.2, 3.5, 10.8],
            [0.7, 3.4, 10],
          ],
          [[0.14, 'estica', 1]],
        ],
        [
          'Sandro Goiano',
          'r',
          8,
          '1c180',
          [
            [-6.4, -16, 50],
            [-4.6, -15, 37],
            [-2, -8, 22],
            [1, -4, 15],
          ],
        ],
      ],
    },
    /* Ronaldo 2009. Posições, uniformes e comemoração lidos quadro a quadro no vídeo do gol, como nos lances de 2012, 2019 e do segundo gol de 2025 */ {
      kit: 'santos2',
      gol: ['Fábio Costa', '#b3202c', '2r185'],
      golpe: 'chutei',
      cena: 1,
      tv: -1,
      el: [
        [
          'Triguinho',
          'r',
          6,
          '2c178',
          [
            [0, -1.5, 52],
            [1.8, 0.6, 44],
            [6, 3, 24],
          ],
        ],
        [
          'Germano',
          'r',
          5,
          '2l182',
          [
            [0, 4.5, 50],
            [1.8, 5, 43],
            [6, 5.4, 22],
          ],
        ],
        [
          'Jorge Henrique',
          'c',
          23,
          '3t169',
          [
            [0, -14, 54],
            [2.5, -11, 38],
            [6, -6, 20],
          ],
        ],
      ],
      zaga: [
        ['Fabão', 3, '3b187'],
        ['Fabiano Eller', 4, '1c186'],
      ],
    },
    /* Liedson 2011: lido no vídeo do gol, o terceiro dele */ {
      kit: 'spfc2',
      gol: ['Rogério Ceni', '#8c1d27', '1c188'],
      golpe: 'chute',
      esp: 1,
      lento: 0.8,
      passe: { s: -1.27, txt: 'The pass is yours', k: 0.7 },
      ini: -5,
      fala: [
        [-5, 'Danilo races down the left'],
        [-2.6, 'Liedson runs into the area'],
        [-1.2, 'Danilo rolls it inside'],
        [-0.5, 'Liedson gets there before the defence'],
      ],
      estrela: [
        [-5, -1.6, 33],
        [-3.4, -2.2, 24],
        [-1.8, -3.2, 14.6],
        [-0.9, -3.5, 10],
      ],
      bola: [
        [-5, 'Danilo'],
        [-1.25, 'Danilo'],
        [0, '*', 0.05],
      ],
      el: [
        [
          'Danilo',
          'c',
          20,
          '2c185',
          [
            [-5, -24, 42],
            [-3.6, -24, 31],
            [-2.2, -22.6, 21.4],
            [-1.25, -20.2, 16],
            [0, -17.4, 12.6],
            [1, -16, 11],
          ],
          [[-1.25, 'passe', 0]],
        ],
        [
          'Emerson',
          'c',
          11,
          '2b172',
          [
            [-5, 9, 34],
            [-2.6, 6.6, 20.6],
            [0, 3.4, 9.6],
            [1, 2.6, 7.6],
          ],
        ],
        [
          'Jorge Henrique',
          'c',
          23,
          '3t169',
          [
            [-5, 15, 36],
            [-1, 12, 19],
            [1, 9.5, 14],
          ],
        ],
        [
          'Paulinho',
          'c',
          8,
          '3c181',
          [
            [-5, 2, 43],
            [-1, 1, 24],
            [1, 0.4, 18],
          ],
        ],
        [
          'Xandão',
          'r',
          3,
          '2c194',
          [
            [-5, -0.4, 27],
            [-3, -1.4, 18],
            [-1.4, -2.2, 11.6],
            [0, -3.4, 9.4],
            [0.7, -3.4, 8.6],
          ],
          [[0.16, 'estical', 0]],
        ],
        [
          'Bruno Uvini',
          'r',
          4,
          '1t188',
          [
            [-5, -14, 27],
            [-2.8, -15, 18.6],
            [-1.2, -15.6, 13],
            [0, -11.4, 11.6],
            [0.8, -9.6, 10.8],
          ],
          [[-1.1, 'estica', 0]],
        ],
        [
          'Luiz Eduardo',
          'r',
          6,
          '2c182',
          [
            [-5, 5, 26],
            [-2, 4, 13.6],
            [0, 2.2, 8],
            [0.8, 1.8, 6.8],
          ],
        ],
        [
          'Jean',
          'r',
          2,
          '3r173',
          [
            [-5, -19, 34],
            [-2.6, -19.6, 23.4],
            [-0.8, -16.4, 17],
            [0.8, -13, 14.6],
          ],
        ],
        [
          'Wellington',
          'r',
          5,
          '2r181',
          [
            [-5, -4, 36],
            [-2, -4.4, 21.6],
            [0, -4, 15],
            [0.8, -3.8, 13.6],
          ],
        ],
      ],
    },
    /* Guerrero 2012. Posições medidas pelas linhas da pequena área e pelas traves nos quadros do vídeo (homografia); a do lado de cá do campo é menos precisa */ {
      kit: 'chelsea',
      gol: ['Čech', '#1f5a43', '0h196'],
      golpe: 'cabecas',
      ini: -6.2,
      tv: -1,
      fala: [
        [-6.2, 'Paulinho cuts from the right to the middle'],
        [-3.3, 'Paulinho finds Danilo'],
        [-2.3, 'Danilo dribbles and shoots'],
        [-1.5, 'Off Cahill! The ball went up'],
      ],
      estrela: [
        [-6.2, 2, 19],
        [-4, 3, 12.6],
        [-2.4, 2.9, 8.2],
        [-1.4, 2.5, 6.7],
      ],
      caido: {
        t: -1.5,
        esp: 0,
        pts: [
          [-6.2, 0.2, 1.2],
          [-4.4, -0.4, 2],
          [-3, -1.6, 3.6],
          [-1.6, -3.2, 6],
        ],
      },
      bola: [
        [-6.2, 'Paulinho'],
        [-3.3, 'Paulinho'],
        [-2.6, 'Danilo'],
        [-1.78, 'Danilo'],
        [-1.52, [-4.5, 0.5, 8.9], 0],
        [0, '*', 2.9],
      ],
      el: [
        [
          'Paulinho',
          'c',
          8,
          '3c181',
          [
            [-6.2, 12, 27],
            [-5, 7.6, 21.6],
            [-4.2, 2.6, 18.4],
            [-3.3, -2.5, 16.4],
            [-1.5, -7, 14.6],
            [1, -9.6, 13.4],
          ],
          [[-3.3, 'passe', 0]],
        ],
        [
          'Danilo',
          'c',
          20,
          '2c185',
          [
            [-6.2, -15, 25],
            [-4, -12.5, 18.5],
            [-2.7, -8.6, 13],
            [-2.2, -6.8, 12],
            [-1.75, -6, 12.2],
            [-1, -5.9, 12.3],
            [1.2, -5, 12],
          ],
          [
            [-2.25, 'corta2', 0],
            [-1.78, 'chutew', 1],
          ],
        ],
        [
          'Emerson',
          'c',
          11,
          '2b172',
          [
            [-6.2, 17, 24],
            [-3, 13, 16],
            [0, 9.4, 9],
            [1.2, 7, 6.4],
          ],
        ],
        [
          'Jorge Henrique',
          'c',
          23,
          '3t169',
          [
            [-6.2, 16, 36],
            [0, 11, 20],
          ],
        ],
        [
          'Cahill',
          'r',
          24,
          '0c193',
          [
            [-6.2, 2.6, 25],
            [-5, 0.6, 18.6],
            [-4, -1.6, 13.8],
            [-2.4, -4.4, 10.4],
            [-1.55, -4.7, 9.3],
            [0, -4.6, 9],
          ],
          [[-1.55, 'carrinhoi', 0]],
        ],
        [
          'Ivanović',
          'r',
          2,
          '0r185',
          [
            [-6.2, -1.6, 26],
            [-5, -3.6, 19.4],
            [-4, -5.4, 15],
            [-2.6, -8.6, 11.4],
            [-1.5, -9.4, 10.2],
            [0.6, -9, 9.6],
          ],
          [[-2.3, 'estica', 0]],
        ],
        [
          'David Luiz',
          'r',
          4,
          '1j189',
          [
            [-6.2, 14, 28],
            [-5.4, 10.8, 23],
            [-4.6, 8.4, 18.2],
            [-3.5, 5.8, 12],
            [-2.6, 3.2, 6.6],
            [-1.4, 0.7, 1.6],
            [0, -1, 0.3],
            [0.8, -1, 0.25],
          ],
          [[0.2, 'cabecap', 0]],
        ],
        [
          'Ashley Cole',
          'r',
          3,
          '3r176',
          [
            [-6.2, 3.4, 23],
            [-4.6, 1.8, 14.4],
            [-3.4, 0, 8.6],
            [-2, -1.2, 3],
            [-1.4, -0.9, 1.2],
            [0, -1.9, 0.3],
            [0.6, -1.9, 0.25],
          ],
        ],
        [
          'Ramires',
          'r',
          7,
          '3r180',
          [
            [-6.2, 10.6, 24.8],
            [-5.4, 7.4, 20.2],
            [-4.6, 6, 15.6],
            [-3.5, 5, 10.4],
            [-2.6, 4, 6],
            [-1.5, 2.8, 1.4],
            [-0.6, 2.5, 0.8],
            [0, 1.3, 1.3],
            [0.5, 1.3, 1.5],
          ],
        ],
      ],
    },
    /* Jô 2017: lido no vídeo do gol */ {
      kit: 'vasco3',
      gol: ['Martín Silva', '#1f9a52', '1c187'],
      golpe: 'freia',
      toque: [0.3, 0.42, 0.95, 0.45],
      ini: -5,
      fala: [
        [-5, 'Marquinhos Gabriel wins the race down the left'],
        [-1.7, 'Cross'],
        [-0.75, 'Deflected past the goalkeeper'],
      ],
      estrela: [
        [-5, -8, 36],
        [-3.4, -6.2, 24],
        [-2.2, -3.6, 14.4],
        [-1.2, -1, 7.2],
        [-0.6, 0.8, 3.8],
      ],
      bola: [
        [-5, 'Marquinhos Gabriel'],
        [-1.45, 'Marquinhos Gabriel'],
        [-0.62, [-3.2, 1.05, 2.6], 0.3],
        [0, '*', 0.4],
      ],
      el: [
        [
          'Marquinhos Gabriel',
          'c',
          31,
          '2t173',
          [
            [-5, -20, 34],
            [-3.6, -20.6, 23.4],
            [-2.4, -21.2, 13.6],
            [-1.45, -20.4, 8],
            [-0.4, -18.6, 6.6],
            [1, -17, 7],
          ],
          [[-1.45, 'cruza', 0]],
        ],
        [
          'Romero',
          'c',
          11,
          '1t178',
          [
            [-5, 4, 37],
            [-3, 7, 22],
            [-1.4, 8, 11],
            [0, 7.2, 5],
            [1, 6.6, 3.6],
          ],
        ],
        [
          'Rodriguinho',
          'c',
          26,
          '2c180',
          [
            [-5, -12, 44],
            [-1, -9, 24],
            [1, -8, 19],
          ],
        ],
        [
          'Fagner',
          'c',
          23,
          '2c168',
          [
            [-5, 17, 48],
            [0, 16, 36],
          ],
        ],
        [
          'Madson',
          'r',
          2,
          '3r175',
          [
            [-5, -17.4, 34],
            [-3.6, -18.4, 23.6],
            [-2.4, -19.4, 14.4],
            [-1.5, -19.2, 9.2],
            [-0.4, -17.8, 7.4],
            [0.8, -17.4, 7.2],
          ],
          [[-1.4, 'carrinhoi', 0]],
        ],
        [
          'Breno',
          'r',
          3,
          '2c187',
          [
            [-5, -6, 31],
            [-3.4, -4.4, 20.4],
            [-2, -4, 11],
            [-0.7, -3.4, 3.9],
            [0.6, -2.6, 2.6],
          ],
          [[-0.62, 'estical', 0]],
        ],
        [
          'Anderson Martins',
          'r',
          4,
          '2c184',
          [
            [-5, 0, 30],
            [-3, 0.6, 18.4],
            [-1.6, 2.6, 10.6],
            [-0.3, 5, 5.4],
            [0.6, 5.2, 4],
          ],
        ],
        [
          'Wellington',
          'r',
          5,
          '3r182',
          [
            [-5, -15, 40],
            [-2.4, -14.6, 20],
            [0, -9, 8],
            [0.8, -8, 7],
          ],
        ],
      ],
    },
    /* Vagner Love 2019 */ {
      kit: 'spfc3',
      gol: ['Tiago Volpi', '#2a7fb5', '1c188'],
      golpe: 'chutew',
      toque: [0.22, 0, 0.54, 1.8],
      desliza: 1,
      lento: 1,
      esp: 1,
      ini: -4.8,
      passe: { s: -2.12, txt: 'The long pass is yours', a: [-1.1, 25], b: [-1.7, 4], alto: 4.9 },
      corte: 0.15,
      tv: -1,
      larg: 36,
      fala: [
        [-4.8, 'Sornoza loses his marker on the right'],
        [-2.2, 'Long ball behind the defence'],
        [-0.9, 'Love hits it first time'],
      ],
      estrela: [
        [-4.8, -1.4, 38],
        [-3.4, -1, 29.6],
        [-2.1, -1.2, 23],
        [-1.1, -1.5, 17],
        [-0.5, -1.6, 13.6],
      ],
      bola: [
        [-4.8, 'Sornoza'],
        [-2.1, 'Sornoza'],
        [0, '*', 4.9],
      ],
      el: [
        [
          'Sornoza',
          'c',
          7,
          '2c173',
          [
            [-4.8, 20, 49],
            [-3.2, 22.6, 43],
            [-2.1, 24, 39.4],
            [-1, 23.6, 37.6],
            [1, 22, 35],
          ],
          [[-2.1, 'lanca', 0]],
        ],
        [
          'Clayson',
          'c',
          25,
          '2t169',
          [
            [-4.8, -14, 45],
            [-2.1, -13.4, 31],
            [0, -12, 20.6],
            [1, -11, 16],
          ],
        ],
        [
          'Boselli',
          'c',
          17,
          '1c184',
          [
            [-4.8, 5, 47],
            [-2.1, 3.6, 33],
            [0, 2.6, 21.6],
            [1, 2, 17],
          ],
        ],
        [
          'Arboleda',
          'r',
          5,
          '4r187',
          [
            [-4.8, 2, 34],
            [-3.4, 1.8, 28.4],
            [-2.1, 1.2, 22],
            [-1, 0.8, 17],
            [0, 0.6, 13.4],
            [0.7, 0.4, 12.4],
          ],
        ],
        [
          'Hudson',
          'r',
          25,
          '2l181',
          [
            [-4.8, 0, 37],
            [-2.1, -0.2, 26],
            [-1, -0.4, 19.6],
            [0, 0.6, 15.4],
            [0.7, 0.4, 14.2],
          ],
        ],
        [
          'Bruno Alves',
          'r',
          3,
          '3r184',
          [
            [-4.8, 22, 43],
            [-3.2, 24, 38.6],
            [-2.1, 23.6, 36.6],
            [0, 21, 31],
          ],
          [[-2, 'estica', 0]],
        ],
        [
          'Reinaldo',
          'r',
          16,
          '3r178',
          [
            [-4.8, 14, 40],
            [-2.1, 13, 33],
            [0.7, 9, 22],
          ],
        ],
        [
          'Luan',
          'r',
          35,
          '3r175',
          [
            [-4.8, 8, 50],
            [-2.1, 6, 37],
            [0.7, 4, 24],
          ],
        ],
      ],
    },
    /* Yuri 2025 */ {
      kit: 'vasco',
      gol: ['Léo Jardim', '#f0643c', '1c188'],
      golpe: 'chute',
      cena: 1,
      el: [
        [
          'Memphis',
          'c',
          10,
          '3f178',
          [
            [0, 4, 40],
            [1.8, 1.6, 27.5],
            [3.6, 1.4, 17],
            [5, 1.4, 12],
          ],
        ],
        [
          'Breno Bidon',
          'c',
          27,
          '2t177',
          [
            [0, -1, 49],
            [2, -0.5, 37],
            [5, -2, 22],
          ],
        ],
        [
          'Robert Renan',
          'r',
          30,
          '2t187',
          [
            [0, 8, 35],
            [1.8, 8.4, 24],
            [4, 6.6, 13],
          ],
        ],
        [
          'Barros',
          'r',
          88,
          '2c180',
          [
            [0, 2, 46],
            [2, 2.4, 35],
            [5, 2, 21],
          ],
        ],
      ],
      zaga: [
        ['Paulo Henrique', 96, '3r176'],
        ['Cuesta', 46, '2c181'],
      ],
    },
    /* Memphis 2025 */ {
      kit: 'vasco',
      gol: ['Léo Jardim', '#f0643c', '1c188'],
      golpe: 'carrinhow',
      lento: 0.9,
      passe: { s: -0.94, txt: 'Yuri’s touch is yours', k: 0.6, alto: 1.15 },
      ini: -7.6,
      tv: -1,
      larg: 34,
      corte: 0.1,
      caido: {
        t: -0.86,
        esp: 1,
        joelhos: 1,
        vira: -0.9,
        levanta: 0.15,
        pts: [
          [-7.6, 0.1, 1],
          [-4.4, 1, 1.8],
          [-2.6, 4.2, 2.2],
          [-1.5, 8.2, 2],
          [-0.9, 10.2, 3.6],
        ],
      },
      fala: [
        [-7.6, 'Breno Bidon gets past Barros'],
        [-6.4, 'And bursts through the middle'],
        [-4.4, 'Matheuzinho receives on the right'],
        [-2.8, 'Yuri Alberto enters the area'],
        [-1.5, 'The goalkeeper comes out at his feet'],
        [-0.85, 'Chipped over the goalkeeper to Memphis'],
      ],
      estrela: [
        [-7.6, -2, 50],
        [-4.4, -3, 33],
        [-2.1, -0.4, 17.4],
        [-1.25, 0.5, 10.8],
        [-0.42, -0.1, 5],
      ],
      bola: [
        [-7.6, 'Breno Bidon'],
        [-4.4, 'Breno Bidon'],
        [-3.6, 'Matheuzinho'],
        [-2.85, 'Matheuzinho'],
        [-2.05, 'Yuri Alberto'],
        [-0.92, 'Yuri Alberto'],
        [0, '*', 1.15],
      ],
      el: [
        [
          'Breno Bidon',
          'c',
          27,
          '2t177',
          [
            [-7.6, 9, 57],
            [-6.4, 7.6, 49],
            [-4.4, 6.4, 35.4],
            [-2, 4.5, 24],
            [1, 3, 13],
          ],
          [[-4.4, 'passe', 1]],
        ],
        [
          'Matheuzinho',
          'c',
          2,
          '2t174L',
          [
            [-7.6, 20, 54],
            [-5.5, 18.5, 43],
            [-3.6, 16, 31.6],
            [-2.85, 14.8, 27],
            [-1, 13, 19],
            [1, 12, 15],
          ],
          [[-2.85, 'passe', 1]],
        ],
        [
          'Yuri Alberto',
          'c',
          9,
          '2t183B',
          [
            [-7.6, 8, 46],
            [-4.4, 9.6, 30.5],
            [-2.1, 11.6, 14.6],
            [-1.25, 12.9, 8.4],
            [-0.92, 12.6, 5.6],
            [-0.4, 13.4, 3.2],
            [0, 14, 1.4],
            [0.6, 14.6, 0.2],
          ],
          [[-0.92, 'passe', 1]],
        ],
        [
          'Barros',
          'r',
          88,
          '2c180',
          [
            [-7.6, 7.8, 54.6],
            [-7, 7.4, 53.4],
            [-5, 7, 51.6],
          ],
          [[-7.3, 'carrinhoi', 0]],
        ],
        [
          'Cuesta',
          'r',
          46,
          '2c181',
          [
            [-7.6, 9.6, 37],
            [-4.4, 10.4, 25.6],
            [-2.1, 11, 17],
            [-1.2, 10, 12.4],
            [0, 9, 9.2],
            [0.6, 8.4, 8.4],
          ],
        ],
        [
          'Robert Renan',
          'r',
          30,
          '2t187',
          [
            [-7.6, 3, 36],
            [-4.4, 3.2, 25.5],
            [-2.1, 3, 15.5],
            [-1.2, 3, 9.8],
            [0, 3, 4.2],
            [0.6, 2.8, 3],
          ],
        ],
        [
          'Paulo Henrique',
          'r',
          96,
          '3r176',
          [
            [-7.6, -3, 45],
            [-4.4, 1, 34],
            [-2.1, 6, 20],
            [0, 8, 7.6],
            [0.6, 7.8, 6.6],
          ],
        ],
      ],
    },
  ];
  const chuta0 = (P, t) => {
    let i = 1;
    while (i < P.length - 1 && t > P[i][0]) i++;
    return i;
  };
  /* trilha suave por tempo; depois do último ponto o jogador desacelera */
  function trilha(P) {
    const n = P.length,
      T = P.map((p, i) => {
        const a = P[Math.max(0, i - 1)],
          b = P[Math.min(n - 1, i + 1)],
          d = b[0] - a[0] || 1;
        return [(b[1] - a[1]) / d, (b[2] - a[2]) / d];
      });
    return (t) => {
      if (n < 2) return [P[0][1], P[0][2]];
      const z = P[n - 1],
        a0 = P[0];
      if (t >= z[0]) {
        const e = (1 - Math.exp(-(t - z[0]) * 2.4)) / 2.4;
        return [z[1] + T[n - 1][0] * e, z[2] + T[n - 1][1] * e];
      }
      if (t <= a0[0]) return [a0[1], a0[2]];
      const i = chuta0(P, t),
        a = P[i - 1],
        b = P[i],
        h = b[0] - a[0],
        s = (t - a[0]) / h,
        s2 = s * s,
        s3 = s2 * s;
      return [1, 2].map(
        (c, j) =>
          (2 * s3 - 3 * s2 + 1) * a[c] + (s3 - 2 * s2 + s) * h * T[i - 1][j] + (3 * s2 - 2 * s3) * b[c] + (s3 - s2) * h * T[i][j],
      );
    };
  }
  const DT = 1 / 40;
  /* ator com tabela de posição, velocidade, direção e passada */
  class Ator {
    constructor(nome, pos, t0, t1, acoes = [], alt = 1.8) {
      Object.assign(this, { nome, pos, t0, acoes, alt });
      const N = (this.N = Math.ceil((t1 - t0) / DT) + 1);
      this.T = [];
      let f = Math.random() * 6,
        dv = null;
      for (let i = 0; i < N; i++) {
        const t = t0 + i * DT,
          a = pos(t - DT * 0.5),
          b = pos(t + DT * 0.5),
          v = [(b[0] - a[0]) / DT, (b[1] - a[1]) / DT],
          s = Math.hypot(...v);
        if (dv === null) dv = s < 0.05 ? Math.PI : Math.atan2(v[0], v[1]);
        else if (s > 0.5) dv += lim(volta(Math.atan2(v[0], v[1]) - dv), -DT * 9, DT * 9);
        f += Mov.passos(s * DT, s);
        this.T.push({ p: pos(t), s, f, dv, ang: dv, v, i: [0, 0] });
      }
      this.T.forEach((e, i) => {
        const a = this.T[Math.max(0, i - 3)],
          b = this.T[Math.min(N - 1, i + 3)];
        e.i = [0, 1].map((j) => lim(((b.v[j] - a.v[j]) / (6 * DT)) * 0.035, -0.24, 0.24));
      });
      const a0 = acoes[0];
      if (a0) this.enc = this.encaixa(a0[0] - (Mov.toque(a0[1]) || [0])[0], a0[1], a0[2]);
    }
    /* acerta a fase da passada para chegar ao gesto no instante tc já com as pernas na posição do primeiro quadro dele */
    encaixa(tc, gesto, esp) {
      const e = this.em(tc),
        g = Mov.le(gesto, 0, esp),
        dif = (f) => {
          const p = Mov.passada(f, Math.max(e.s, 1));
          return [0, 7, 8, 10, 11].reduce((s, j) => s + 1 - Math.abs(p.q[j].reduce((a, v, c) => a + v * g.q[j][c], 0)), 0);
        };
      let m = 9,
        k = 0;
      for (let x = 0; x < 2; x += 0.05) {
        const v = dif(e.f + x);
        if (v < m) {
          m = v;
          k = x;
        }
      }
      this.T.forEach((a) => (a.f += k));
      return [dif(e.f), m];
    }
    mira(bola) {
      let a = null;
      this.T.forEach((e, i) => {
        const b = bola(this.t0 + i * DT),
          q = Math.atan2(b[0] - e.p[0], b[2] - e.p[1]),
          w = suave((e.s - 0.9) / 1.3),
          al = q + volta(e.dv - q) * w;
        a = a === null ? al : a + lim(volta(al - a), -DT * 8, DT * 8);
        e.ang = a;
      });
    }
    em(t) {
      const u = lim((t - this.t0) / DT, 0, this.N - 1.001),
        i = u | 0,
        k = u - i,
        a = this.T[i],
        b = this.T[i + 1];
      return {
        p: [mix(a.p[0], b.p[0], k), mix(a.p[1], b.p[1], k)],
        s: mix(a.s, b.s, k),
        f: mix(a.f, b.f, k),
        dv: a.dv,
        ang: a.ang + volta(b.ang - a.ang) * k,
        i: [mix(a.i[0], b.i[0], k), mix(a.i[1], b.i[1], k)],
      };
    }
    pose(t) {
      const e = this.em(t);
      let p = Mov.passada(e.f, e.s),
        g = 0;
      for (const [tc, m, esp, x = {}] of this.acoes) {
        const ct = (Mov.toque(m) || [0])[0],
          u = t - tc + ct,
          d = Mov.dur(m),
          w = x.fica ? suave((u + 0.14) / 0.14) : suave((u + 0.14) / 0.14) * (1 - suave((u - d + 0.02) / 0.22));
        if (w > 0) {
          p = Mov.mistura(p, Mov.le(m, lim(u, 0, d), esp), w);
        }
      }
      return { p, e };
    }
    osso(t, olha) {
      const { p, e } = this.pose(t);
      return Mov.inclina(Mov.corpo(p, [e.p[0], 0, e.p[1]], e.ang, this.alt, { olha }), e.i);
    }
  }
  /* o atacante: corre pela trilha até o começo do golpe e o movimento encaixa o pé (ou a cabeça) na bola em t = 0 */
  const CHEGA = 0.12,
    SOBE = 0.14; // o pé de apoio pousa CHEGA segundos antes do toque e leva SOBE segundos no ar
  class Estrela {
    constructor(golpe, q, ang, pts, esp, alt, toque) {
      const tq = toque || Mov.toque(golpe);
      Object.assign(this, { golpe, q, ang, esp, alt, ct: tq[0], d: Mov.dur(golpe), k: alt / 1.8 });
      const s = esp ? -1 : 1;
      this.tq = [s * tq[1], tq[2], tq[3]];
      const r0 = (this.r0 = this.raiz(q.x, q.z)),
        F = [Math.sin(ang), Math.cos(ang)];
      pts = pts || [[-this.ct - 3.4, r0[0] - F[0] * 0.9 - F[0] * 5 * 2, r0[1] - F[1] * 11]];
      const P = [...pts.filter((p) => p[0] < -this.ct - 0.1), [-this.ct, ...r0]];
      this.ator = new Ator('*', trilha(P), Math.min(P[0][0], -1), 0.2, [], alt);
      this.enc = this.ator.encaixa(-this.ct - DT, golpe, esp);
    }
    raiz(x, z) {
      const F = [Math.sin(this.ang), Math.cos(this.ang)],
        D = [-F[1], F[0]],
        [l, , f] = this.tq,
        k = this.k;
      return [x - (D[0] * l + F[0] * f) * k, z - (D[1] * l + F[1] * f) * k];
    }
    mira(b) {
      this.ator.mira(b);
      const T = this.ator.T,
        n = T.length;
      for (let i = 0; i < n; i++) {
        const t = this.ator.t0 + i * DT,
          w = suave((t + this.ct + 0.45) / 0.45);
        T[i].ang += volta(this.ang - T[i].ang) * w;
      }
    }
    /* s: tempo antes do golpe; u: tempo dentro do golpe (ou nulo) ; b: bola no contato */
    /* pênalti: corrida e chute vêm inteiros de uma captura real (Carnegie Mellon). O pé de apoio já pousa parado ao lado da bola e a raiz não é mais emendada na corrida.
    Antes da corrida, o corpo espera de pé, no lugar em que a captura começa */
    penalti(s, u, b, olha) {
      if (u == null) u = Math.min(0, s + this.ct);
      const r = this.raiz(b[0], b[2]),
        k = this.k,
        F = [Math.sin(this.ang), Math.cos(this.ang)],
        D = [-F[1], F[0]],
        g = Mov.le(this.golpe, lim(u, 0, this.d), this.esp),
        x = Math.max(0, u - this.d),
        v = 0.9 * Math.exp(-x * 1.8),
        an = (0.9 - v) / 1.8,
        w = suave(u / 0.3);
      let p = g;
      if (w < 1) {
        const e = Mov.le('parado', 0);
        e.r = [g.r[0], e.r[1], g.r[2]];
        p = Mov.mistura(e, g, w);
      }
      if (x > 0) p = Mov.mistura(g, Mov.passada(an / 0.6, v), suave(x / 0.3));
      const pos = [
        r[0] + (D[0] * g.r[0] + F[0] * g.r[2]) * k + F[0] * an,
        r[1] + (D[1] * g.r[0] + F[1] * g.r[2]) * k + F[1] * an,
      ];
      const y = u - this.ct;
      this.fim = { pos, v: 0 };
      /* os olhos ficam na bola até o toque e depois acompanham o chute */
      const o = Mov.corpo(p, [pos[0], 0, pos[1]], this.ang, this.alt, { olha: x > 0 || w < 1 ? olha : null });
      if (olha && u > 0) {
        const v = suave((y - 0.03) / 0.3),
          A = [b[0], 0.11, b[2]].map((m, i) => mix(m, olha[i], v));
        Mov.mira(o, A, suave(u / 0.3));
      }
      return o;
    }
    /* cavada: o pé entra por baixo da bola e para logo depois. No vídeo do gol, os braços ficam baixos e perto do corpo e o tronco quase não sai do lugar */
    cavada(u, b, e, p, olha, w) {
      const x = u - this.ct,
        r = this.raiz(b[0], b[2]),
        g = Mov.le(this.golpe, x > 0 ? this.ct + 0.09 * (1 - Math.exp(-x * 7)) : lim(u, 0, this.d), this.esp),
        k = this.k,
        F = [Math.sin(this.ang), Math.cos(this.ang)],
        D = [-F[1], F[0]],
        de = suave(w),
        v = suave((x - 0.28) / 0.4),
        pos = [
          mix(e.p[0], r[0] + (D[0] * g.r[0] + F[0] * g.r[2]) * k, de),
          mix(e.p[1], r[1] + (D[1] * g.r[0] + F[1] * g.r[2]) * k, de),
        ];
      p = Mov.mistura(Mov.mistura(p, g, de), Mov.passada(x * 1.3, 1.1), v);
      const an = Math.max(0, x - 0.4) * 0.5;
      pos[0] += F[0] * an;
      pos[1] += F[1] * an;
      this.fim = { pos, v: 0 };
      let o = Mov.corpo(p, [pos[0], 0, pos[1]], e.ang + volta(this.ang - e.ang) * de, this.alt, { olha });
      const i = suave((x + 0.16) / 0.2) * (1 - suave((x - 0.45) / 0.6));
      const bw = suave((x + 0.3) / 0.25) * (1 - suave((x - 0.75) / 0.6));
      if (bw > 0.01) {
        const s = 0.12 * Math.sin(lim(x + 0.3, 0, 1.2) * 4);
        Mov.gesto(
          o,
          [[0.36, -0.9, 0.12 + s], [0.1, -0.62, 0.72], bw * 0.88],
          [[0.36, -0.9, 0.02 - s], [0.1, -0.68, 0.66], bw * 0.88],
        );
      }
      if (i > 0.01) {
        Mov.reclina(o, -0.14 * i, 0);
        Mov.mira(o, [olha ? olha[0] : 0, (olha ? olha[1] : 1) + 0.6, olha ? olha[2] : 0], i);
      }
      return o;
    }
    /* chute em corrida: o pé de apoio pousa ao lado da bola cerca de um décimo de segundo antes do toque e fica parado; o corpo passa por cima dele */
    apoia(o, u) {
      const y = u - this.ct;
      if (y <= -CHEGA - SOBE || y >= 0.3) return o;
      if (!this.pisa) {
        const r = this.raiz(this.q.x, this.q.z),
          g = Mov.le(this.golpe, this.ct, this.esp),
          k = this.k,
          F = [Math.sin(this.ang), Math.cos(this.ang)],
          D = [-F[1], F[0]],
          c = Mov.corpo(
            g,
            [r[0] + (D[0] * g.r[0] + F[0] * g.r[2]) * k, 0, r[1] + (D[1] * g.r[0] + F[1] * g.r[2]) * k],
            this.ang,
            this.alt,
            {},
          ),
          l = (n) => Math.hypot(c['to' + n][0] - this.q.x, c['to' + n][2] - this.q.z),
          n = l('E') > l('D') ? 'E' : 'D';
        this.pisa = { n, to: c['to' + n], pf: c['pf' + n], pu: c['pu' + n] };
      }
      const P = this.pisa,
        x = (y + CHEGA + SOBE) / SOBE,
        w = suave(x) * (1 - suave((y - 0.1) / 0.18)),
        T = { E: o.toE, D: o.toD };
      T[P.n] = T[P.n].map((v, i) => mix(v, P.to[i], w) + (i === 1 && x < 1 ? 0.07 * Math.sin(Math.PI * x) : 0));
      Mov.perna(o, T);
      for (const m of ['pf', 'pu']) {
        const v = o[m + P.n].map((c, i) => mix(c, P[m][i], w)),
          l = Math.hypot(...v) || 1;
        o[m + P.n] = v.map((c) => c / l);
      }
      return o;
    }
    osso(s, u, b, olha, w = 1) {
      const o = this.golpeia(s, u, b, olha, w);
      return this.finca && this.golpe === 'chute' && u != null ? this.apoia(o, u) : o;
    }
    golpeia(s, u, b, olha, w = 1) {
      if (this.golpe === 'penalti') return this.penalti(s, u, b, olha);
      const t = Math.min(s, -this.ct),
        e = this.ator.em(t);
      let p = Mov.passada(e.f, s > -this.ct + 0.02 && u == null ? 0 : e.s);
      if (u == null)
        return Mov.inclina(
          Mov.corpo(p, [e.p[0], 0, e.p[1]], e.ang, this.alt, { olha }),
          e.i.map((v) => v * (1 - suave((t + this.ct + 0.3) / 0.3))),
        );
      if (this.cava) return this.cavada(u, b, e, p, olha, w);
      const r = this.raiz(b[0], b[2]),
        g = Mov.le(this.golpe, lim(u, 0, this.d), this.esp),
        k = this.k,
        F = [Math.sin(this.ang), Math.cos(this.ang)],
        D = [-F[1], F[0]],
        de = mix(0, 1, suave(w)),
        pos = [
          mix(e.p[0], r[0] + (D[0] * g.r[0] + F[0] * g.r[2]) * k, de),
          mix(e.p[1], r[1] + (D[1] * g.r[0] + F[1] * g.r[2]) * k, de),
        ];
      let f = 0,
        v = 0;
      /* chute esticado: a perna vai no alto, o corpo cai e desliza sentado, depois levanta */
      const ud = u - this.ct - 0.1;
      if (this.desliza && ud > 0) {
        const an = (this.curto ? 1.1 : 2.9) * (1 - Math.exp(-ud * 2.2));
        p = Mov.mistura(g, Mov.le('carrinhow', lim(0.33 + ud * 0.7, 0, 0.6), this.esp), suave(ud / 0.24));
        if (ud > 0.95) p = Mov.mistura(p, Mov.le('levantac', lim((ud - 0.95) * 0.95, 0, 0.72), 0), suave((ud - 0.95) / 0.25));
        const g0 = Mov.le(this.golpe, this.ct + 0.1, this.esp).r,
          e0 = [r[0] + (D[0] * g0[0] + F[0] * g0[2]) * k, r[1] + (D[1] * g0[0] + F[1] * g0[2]) * k];
        pos[0] = e0[0] + F[0] * an;
        pos[1] = e0[1] + F[1] * an;
        this.fim = { pos, v: 0 };
        return Mov.corpo(p, [pos[0], 0, pos[1]], this.ang, this.alt, { olha: ud < 0.5 ? null : olha });
      }
      if (u > this.d) {
        const x = u - this.d;
        v = 3 * Math.exp(-x * 1.6);
        const an = (3 * (1 - Math.exp(-x * 1.6))) / 1.6;
        f = an / 0.9;
        if (!/carr|peix/.test(this.golpe)) {
          pos[0] += F[0] * an;
          pos[1] += F[1] * an;
          p = Mov.mistura(g, Mov.passada(f, v), suave(x / 0.25));
        } else
          p = Mov.mistura(
            g,
            Mov.le(/peix/.test(this.golpe) ? 'levantaf' : 'levantac', lim((x - 0.35) * 0.9, 0, 0.72)),
            suave((x - 0.2) / 0.3),
          );
      } else p = Mov.mistura(p, g, de);
      this.fim = { pos, v };
      return Mov.corpo(p, [pos[0], 0, pos[1]], e.ang + volta(this.ang - e.ang) * de, this.alt, { olha });
    }
  }
  function aparencia(s) {
    return {
      ...(s.endsWith('B') ? { barba: 0.5 } : {}),
      ...(s[1] === 'f' ? { tiara: '#161618' } : {}),
      pele: ['#eac7ae', '#dba987', '#b98260', '#8a5a3c', '#54331f'][+s[0]],
      hc: s.endsWith('L') ? '#cdb36c' : ['#6b4a2c', '#2a1b12', '#1b120d', '#120c09', '#0d0907'][+s[0]],
      cabelo: {
        c: 'cheio',
        r: 'raspado',
        l: 'solto',
        k: 'cachos',
        j: 'juba',
        t: 'degrade',
        b: 'careca',
        h: 'capacete',
        f: 'rente',
        q: 'coque',
      }[s[1]],
      alt: parseInt(s.slice(2)) / 100,
    };
  }
  /* monta o lance de uma fase; q traz o ponto do toque e hc a altura */
  function abre(i, q, alt, n) {
    const d = DADOS[i],
      bz = [q.x, q.hc, q.z],
      ang = Math.atan2(-q.x * (q.z < 4 ? 0.2 : 0.75), -q.z),
      rente = d.desliza && q.hc < 0.3,
      Es = new Estrela(rente ? 'chute' : d.golpe, q, ang, d.estrela, d.esp, alt, rente ? 0 : d.toque),
      t0 = d.ini,
      A = d.el.map(([nm, lado, num, ap, pts, ac = []]) => {
        const a = new Ator(
          nm,
          trilha(pts),
          t0,
          2.6,
          ac.map((x) => (x[1].startsWith('carr') ? [x[0], x[1], x[2], {}] : x)),
          aparencia(ap).alt,
        );
        a.lado = lado;
        a.chave = `${lado}:${lado === 'c' ? n : d.kit}#${num}#${ap}`;
        return a;
      }),
      acha = (nm) => (nm === '*' ? Es.ator : A.find((a) => a.nome === nm));
    const pe = (nm, t) => {
        const e = acha(nm).em(Math.min(t, nm === '*' ? -Es.ct : 9)),
          k = 0.5 + 0.2 * Math.abs(Math.sin(e.f * Math.PI * 0.5));
        return [e.p[0] + Math.sin(e.dv) * k, R, e.p[1] + Math.cos(e.dv) * k];
      },
      no = (b, t) => (Array.isArray(b[1]) ? b[1] : pe(b[1], t)),
      B = [...d.bola];
    const u = B[B.length - 1];
    if (u[0] < 0) B.push([0, 'fim', 0]);
    const bola = (t) => {
      if (t <= B[0][0]) return no(B[0], t0);
      let j = 1;
      while (j < B.length - 1 && t > B[j][0]) j++;
      const a = B[j - 1],
        b = B[j],
        k = lim((t - a[0]) / (b[0] - a[0]), 0, 1);
      if (a[1] === b[1] && !Array.isArray(a[1])) return pe(a[1], t);
      const p = no(a, a[0]),
        f = j === B.length - 1 ? bz : no(b, b[0]),
        h = b[2] || 0,
        e = h > 0.6 ? k : 1 - (1 - k) ** 1.25;
      return [mix(p[0], f[0], e), Math.max(R, mix(p[1], f[1], k) + 4 * h * k * (1 - k)), mix(p[2], f[2], e)];
    };
    /* nome de quem está com a bola e de quem vai receber, para a legenda sobre os jogadores */
    const quem = (t) => {
      let j = 1;
      while (j < B.length - 1 && t > B[j][0]) j++;
      const N = [B[j - 1][1], B[j][1]].filter((x) => typeof x === 'string').map((x) => (x === 'fim' ? '*' : x));
      if (j === B.length - 1 && !N.includes('*')) N.push('*');
      return [...new Set(N)].map((x) => [x, acha(x).em(Math.min(t, x === '*' ? -Es.ct : 9)).p]);
    };
    Es.desliza = (d.desliza && !rente) || (d.cai && Es.golpe === 'chute');
    if (d.cai) Es.curto = 1;
    Es.mira(bola);
    A.forEach((a) => a.mira(bola));
    return { d, t0, Es, A, bola, quem, rivais: A.filter((a) => a.lado === 'r') };
  }
  /* atacante sozinho, para o desafio e o treino */
  const solo = (golpe, q, ang, alt, pts, esp = /^(chute|passes)/.test(golpe) ? 1 : 0) => {
    const e = new Estrela(golpe, q, ang, pts, esp, alt);
    e.mira(() => [q.x, R, q.z]);
    return e;
  };
  return { DADOS, Ator, Estrela, abre, solo, trilha, aparencia, suave, volta };
})();
if (typeof module !== 'undefined') module.exports = Lances;
