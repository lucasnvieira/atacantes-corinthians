/* Camisa 9: roupa, traços e corpo de cada jogador. Alturas reais (Wikidata); as outras proporções são interpretação do desenho. */
const Roupas = (() => {
  const BR = '#f5f5f3',
    PR = '#17171a',
    br = { cor: BR, calcao: PR, meia: BR, meia2: PR, chuteira: '#1b1b1e', nc: PR, gola: PR, num: 9 },
    pr = { cor: PR, calcao: BR, meia: PR, meia2: BR, chuteira: '#e9e9e9', nc: BR, gola: PR, num: 9 };
  /* corpo do Yuri Alberto (rodada 4b): pares [altura no molde, metros para fora ou para dentro]; o terceiro número, quando existe, é a medida de frente para trás.
   Pernas pela foto de frente. Tronco mais fino na cintura e na barriga: na foto a largura ali é do pano solto, não do corpo */
  const PORTE_YURI = {
    perfil: {
      meia: [
        [0.07, 0.002],
        [0.13, 0.005],
        [0.18, 0.004],
        [0.24, 0.003],
        [0.3, -0.007],
        [0.35, -0.0125],
        [0.4, -0.01],
        [0.431, -0.014],
      ],
      perna: [
        [0.376, -0.032],
        [0.395, -0.017],
        [0.415, -0.006],
        [0.435, -0.003],
        [0.48, 0],
      ],
      camisa: [
        [0.86, 0, -0.004],
        [0.96, -0.008, -0.012],
        [1.05, -0.018, -0.026],
        [1.15, -0.018, -0.018],
        [1.27, -0.004, -0.006],
        [1.34, 0],
      ],
      calcao: [
        [0.63, 0],
        [0.82, -0.002, -0.002],
        [0.9, -0.008, -0.014],
        [0.963, -0.018, -0.024],
      ],
    },
  };
  /* rosto e pintura do Yuri Alberto (rodada 5), pela foto de frente. As tatuagens são manchas genéricas, não a cópia das dele */
  const CARA_YURI = {
    meia2: BR,
    pele: '#c48e6a',
    hc: '#1c130f',
    sob: '#120c09',
    sobG: 0.0012,
    sobReta: 1,
    cabelo: 'ondulado',
    lados: 0.8,
    barba: 0.92,
    cheia: 1,
    rosto: { pescoco: -0.03 },
    alta: 0.53,
    tatu: [
      [0, 0.18, 0.9],
      [0.5, 0.18, 0.9],
    ],
    punho: [0.5],
  };
  const R = {
    Luizão: {
      ...br,
      ano: 2001,
      alt: 1.78,
      pele: '#d3a07a',
      hc: '#2b1d14',
      cabelo: 'raspado',
      denso: 0.72,
      barba: 0.05,
      sobReta: 1,
      sobG: 0.0012,
      lados: 0.6,
      pinta: (A) => {
        for (const c of [0, 0.5, 1])
          for (const s of [-1, 1])
            A.forma(
              [
                [c + s * 0.125, 0],
                [c + s * 0.137, 0],
                [c + s * 0.075, 0.3],
                [c + s * 0.063, 0.3],
              ],
              PR,
            );
      },
      rosto: {},
      manga: [
        [0, BR],
        [0.86, PR],
      ],
      corpo: { ombro: 1.03, peito: 1.04, cintura: 1.04, coxa: 1.08 },
    },
    Tévez: {
      ...br,
      ano: 2005,
      alt: 1.73,
      num: 10,
      pele: '#c18a5e',
      hc: '#120d0b',
      cabelo: 'encaracolado',
      capitao: 1,
      lista: '#e9e9e6',
      sobG: 0.0022,
      rosto: { labio: 0.002, pescoco: 0.1 },
      porte: { tronco: 0.007, coxa: 0.01, braco: 0.006, ombro: 0.006, canela: 0.004 },
      meia2: BR,
      manga: [
        [0, BR],
        [0.88, PR],
      ],
      corpo: { ombro: 1.05, peito: 1.06, cintura: 1.05, coxa: 1.12, braco: 1.06, rosto: 1.03 },
    },
    Herrera: {
      ...br,
      ano: 2008,
      alt: 1.81,
      pele: '#e2b08b',
      hc: '#17100d',
      cabelo: 'solto',
      barba: 0.05,
      sobReta: 1,
      sobG: 0.0015,
      rosto: {},
      manga: [
        [0, BR],
        [0.86, PR],
      ],
      corpo: { ombro: 1.03 },
    },
    Ronaldo: {
      ...br,
      ano: 2009,
      alt: 1.83,
      pele: '#b67e57',
      hc: '#2a1d14',
      hcp: '#4a3524',
      cabelo: 'crespo',
      sobe: 0.012,
      rosto: { labio: 0.003 },
      manga: [
        [0, BR],
        [0.86, PR],
      ],
      corpo: { ombro: 1.04, peito: 1.08, cintura: 1.17, barriga: 0.75, coxa: 1.12, braco: 1.12, rosto: 1.1 },
    },
    Liedson: {
      ...br,
      ano: 2011,
      alt: 1.75,
      pele: '#8a563a',
      hc: '#120c09',
      cabelo: 'raspado',
      denso: 0.8,
      sobe: 0.017,
      entrada: 0.01,
      barba: 0.03,
      rosto: {},
      manga: [
        [0, BR],
        [0.86, PR],
      ],
      corpo: { ombro: 0.94, peito: 0.93, cintura: 0.92, coxa: 0.93, braco: 0.88, rosto: 0.94 },
    },
    Guerrero: {
      ...pr,
      ano: 2013,
      alt: 1.85,
      pele: '#c08a62',
      hc: '#1d130e',
      hcp: '#3a281c',
      cabelo: 'lateral',
      lados: 0.4,
      barba: 0.08,
      sobReta: 1,
      manga: [
        [0, PR],
        [0.9, BR],
      ],
      pinta: (A) => A.listras(26, 0.006, '#d9d9d9', 0.055, 1),
      corpo: { ombro: 1.07, peito: 1.05, coxa: 1.05, braco: 1.08 },
    },
    'Vagner Love': {
      ...pr,
      ano: 2015,
      num: 99,
      alt: 1.72,
      pele: '#5c3825',
      hc: '#100b09',
      cabelo: 'careca',
      barba: 0.8,
      cheia: 1,
      sobG: -0.0018,
      rosto: { labio: 0.002, pescoco: 0.06 },
      manga: [
        [0, PR],
        [0.9, BR],
      ],
      pinta: (A) => A.listras(30, 0.005, '#d9d9d9', 0.055, 1),
      corpo: { ombro: 1.02, peito: 1.04, cintura: 1.03, coxa: 1.08, braco: 1.05 },
    },
    Jô: {
      ...br,
      ano: 2017,
      alt: 1.89,
      num: 7,
      pele: '#855638',
      hc: '#120c09',
      cabelo: 'cachinho',
      lados: 0.72,
      barba: 0.04,
      rosto: { labio: 0.002 },
      manga: [
        [0, BR],
        [0.9, PR],
      ],
      pinta: (A) =>
        A.forma(
          [
            [0.17, 0.05],
            [0.33, 0.05],
            [0.275, 1],
            [0.225, 1],
          ],
          PR,
        ),
      corpo: { ombro: 1.04, peito: 1.02 },
    },
    'Yuri Alberto': {
      ...br,
      ano: 2024,
      alt: 1.83,
      cano: 0.62,
      porte: PORTE_YURI,
      ...CARA_YURI,
      chuteira: '#e8425a',
      manga: [
        [0, '#cfcfcd'],
        [0.3, '#77777a'],
        [0.7, PR],
      ],
      pinta: (A) => A.grad(0.55, 1, 'rgba(23,23,26,0)', 'rgba(23,23,26,.92)'),
      corpo: { ombro: 1.03, peito: 1.02, coxa: 1.03 },
    },
    'Memphis Depay': {
      ...pr,
      ano: 2025,
      alt: 1.78,
      num: 10,
      calcao: PR,
      pele: '#a26c48',
      hc: '#130d0a',
      cabelo: 'raspado',
      denso: 0.9,
      linha: 'reta',
      sobReta: 1,
      rosto: { labio: 0.002 },
      tatu: [
        [0, 0, 1],
        [0.5, 0.2, 1],
      ],
      barba: 0.85,
      cheia: 1,
      tiara: '#f4f4f2',
      elastica: 1,
      chuteira: '#f2f2f2',
      manga: [
        [0, BR],
        [0.42, PR],
      ],
      pinta: (A) => A.ret(0, 0.05, 1, 0.13, BR),
      corpo: { ombro: 1.12, peito: 1.1, coxa: 1.12, braco: 1.24 },
    },
    cassio: {
      cor: '#f2c230',
      calcao: '#1b1b1e',
      meia: '#f2c230',
      chuteira: '#f4f4f4',
      nc: '#17171a',
      gola: '#17171a',
      num: 12,
      alt: 1.95,
      longa: 1,
      luva: '#f3f3f3',
      pele: '#dba987',
      hc: '#2a1a12',
      cabelo: 'coque',
      manga: [
        [0, '#f2c230'],
        [0.92, '#17171a'],
      ],
      pinta: (A) => {
        A.ret(0.485, 0.05, 0.03, 0.95, '#17171a');
        A.ret(0, 0.05, 0.015, 0.95, '#17171a');
        A.ret(0.985, 0.05, 0.015, 0.95, '#17171a');
      },
      corpo: { ombro: 1.12, peito: 1.13, cintura: 1.1, coxa: 1.12, braco: 1.16, rosto: 1.03 },
    },
    marcador: {
      cor: '#2f62c9',
      calcao: '#f2f2f2',
      meia: '#2f62c9',
      chuteira: '#1b1b1e',
      nc: '#f4f4f4',
      gola: '#f2f2f2',
      num: 4,
      alt: 1.82,
      pele: '#b07a55',
      hc: '#1b120d',
      cabelo: 'curto',
      manga: [
        [0, '#2f62c9'],
        [0.88, '#f2f2f2'],
      ],
    },
    /* adversários: só as cores e o desenho geral da camisa, sem escudo e sem patrocínio */
    times: {
      santos: {
        cor: BR,
        calcao: BR,
        meia: PR,
        chuteira: '#1b1b1e',
        nc: '#c8202c',
        gola: PR,
        manga: [
          [0, PR],
          [0.5, BR],
        ],
        pinta: (A) => A.listras(18, 0.0277, PR, 0.05, 1),
      },
      sport: {
        cor: '#c8152a',
        calcao: BR,
        meia: PR,
        meia2: '#c8152a',
        chuteira: '#1b1b1e',
        nc: '#f0c93a',
        gola: PR,
        manga: [
          [0, PR],
          [0.4, '#c8152a'],
          [0.75, PR],
        ],
        pinta: (A) => {
          for (let i = 0; i < 4; i++) A.ret(0, 0.12 + i * 0.24, 1, 0.12, PR);
        },
      },
      spfc: {
        cor: BR,
        calcao: BR,
        meia: BR,
        chuteira: '#1b1b1e',
        nc: PR,
        gola: BR,
        manga: [[0, BR]],
        pinta: (A) => {
          A.ret(0, 0.36, 1, 0.075, '#d1121f');
          A.ret(0, 0.47, 1, 0.075, PR);
        },
      },
      spfc2: {
        cor: '#c8101d',
        calcao: '#c8101d',
        meia: '#c8101d',
        chuteira: '#1b1b1e',
        nc: BR,
        gola: '#c8101d',
        manga: [
          [0, '#c8101d'],
          [0.85, PR],
        ],
        pinta: (A) => {
          A.listras(14, 0.024, PR, 0.05, 1);
          A.ret(0, 0, 0, 0, PR);
          for (let i = 0; i < 14; i++) {
            A.ret((i + 0.5) / 14 - 0.017, 0.05, 0.005, 0.95, BR);
            A.ret((i + 0.5) / 14 + 0.012, 0.05, 0.005, 0.95, BR);
          }
        },
      },
      chelsea: {
        cor: '#1741b0',
        calcao: '#1741b0',
        meia: BR,
        chuteira: '#e9e9e9',
        nc: BR,
        gola: '#0f2f86',
        manga: [
          [0, '#1741b0'],
          [0.9, BR],
        ],
      },
      vasco: {
        cor: PR,
        calcao: PR,
        meia: PR,
        chuteira: '#1b1b1e',
        nc: BR,
        gola: PR,
        manga: [[0, PR]],
        pinta: (A) => {
          A.forma(
            [
              [0.09, 0.02],
              [0.18, 0.02],
              [0.43, 1],
              [0.34, 1],
            ],
            BR,
          );
          A.forma(
            [
              [0.91, 0.02],
              [0.82, 0.02],
              [0.57, 1],
              [0.66, 1],
            ],
            BR,
          );
        },
      },
      vasco2: {
        cor: BR,
        calcao: BR,
        meia: BR,
        chuteira: '#1b1b1e',
        nc: '#c8152a',
        gola: BR,
        manga: [[0, BR]],
        pinta: (A) => {
          A.forma(
            [
              [0.09, 0.02],
              [0.18, 0.02],
              [0.43, 1],
              [0.34, 1],
            ],
            PR,
          );
          A.forma(
            [
              [0.91, 0.02],
              [0.82, 0.02],
              [0.57, 1],
              [0.66, 1],
            ],
            PR,
          );
        },
      },
    },
    goleiro: (c) => ({
      cor: c,
      calcao: '#1b1b1e',
      meia: c,
      manga: [
        [0, c],
        [0.92, '#17171a'],
      ],
      pinta: null,
      nc: BR,
      gola: '#17171a',
    }),
  };
  /* camisa e cabelo do jogo da fase, conferidos no vídeo de cada gol */
  const R25 = {
    ...br,
    ano: 2025,
    calcao: BR,
    lista: PR,
    meia: BR,
    meia2: BR,
    gola: BR,
    manga: [[0, PR]],
    /* ombros pretos em corte raglã e faixa lateral, como na final de 2025 */ pinta: (A) => {
      for (const c of [0, 0.5, 1])
        A.forma(
          [
            [c - 0.115, 0],
            [c + 0.115, 0],
            [c + 0.05, 0.24],
            [c + 0.03, 0.4],
            [c + 0.03, 1],
            [c - 0.03, 1],
            [c - 0.03, 0.4],
            [c - 0.05, 0.24],
          ],
          PR,
        );
    },
  };
  R['Ronaldo@2009'] = {
    ...R.Ronaldo,
    ...pr,
    calcao: PR,
    meia: PR,
    meia2: PR,
    chuteira: '#f1f1ef',
    ano: 2009,
    rosto: { labio: 0.003 },
    manga: [
      [0, PR],
      [0.55, BR],
      [0.6, PR],
    ],
    pinta: null,
  };
  R['Guerrero@2012'] = {
    ...R.Guerrero,
    ...br,
    ano: 2012,
    tatu: [
      [0, 0.45, 1],
      [0.5, 0.45, 1],
    ],
    rosto: {},
    manga: [
      [0, BR],
      [0.92, PR],
    ],
    pinta: null,
  };
  R['Vagner Love@2019'] = {
    ...R['Vagner Love'],
    ...br,
    ano: 2019,
    num: 9,
    lista: '#e9e9e6',
    porte: { tronco: 0.004, braco: 0.005, coxa: 0.005 },
    meia2: BR,
    chuteira: '#efeae6',
    manga: [
      [0, BR],
      [0.92, PR],
    ],
    pinta: null,
  };
  R['Herrera@2008'] = {
    ...R.Herrera,
    num: 17,
    cabelo: 'solto',
    hc: '#17100d',
    barba: 0.05,
    rosto: {},
    meia2: BR,
    chuteira: '#2456c4',
  };
  R['Liedson@2011'] = { ...R.Liedson, rosto: {}, manga2: BR, meia2: BR, manga: [[0, BR]] };
  R['Yuri Alberto@2025'] = { ...R['Yuri Alberto'], ...R25, chuteira: '#e0436b' };
  R['Memphis Depay@2025'] = { ...R['Memphis Depay'], ...R25, num: 10, chuteira: '#f2682c', tiara: '#161618', elastica: 0 };
  R['Jô@2017'] = { ...R['Jô'], pinta: null, lista: '#e9e9e6', meia2: BR };
  const reserva = (cor, colete, cal) => ({
    cor,
    calcao: cal,
    meia: cal,
    chuteira: '#1b1b1e',
    nc: colete,
    gola: cor,
    manga: [[0, cor]],
    pinta: (A) => {
      A.ret(0, 0.1, 1, 0.72, colete);
    },
  });
  Object.assign(R.times, {
    palmeiras: {
      cor: '#12693f',
      calcao: BR,
      meia: '#12693f',
      chuteira: '#1b1b1e',
      nc: BR,
      gola: BR,
      manga: [
        [0, '#12693f'],
        [0.92, BR],
      ],
      pinta: null,
    },
    vasco3: { ...R.times.vasco, calcao: BR },
    reserva17: reserva(BR, '#3f9bdc', PR),
    santos2: {
      cor: BR,
      calcao: BR,
      meia: BR,
      chuteira: '#1b1b1e',
      nc: '#3a3a3d',
      gola: BR,
      manga: [
        [0, BR],
        [0.9, '#c9c9c6'],
      ],
      pinta: null,
    },
    spfc3: { ...R.times.spfc2, calcao: BR, meia: PR },
    reserva09: reserva(PR, '#ee5a20', PR),
    reserva12: reserva(PR, '#a8703c', PR),
    reserva25: reserva(BR, '#e8e23c', BR),
  });
  return R;
})();
