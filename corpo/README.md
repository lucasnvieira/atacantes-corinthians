# Corpos, rostos e movimentos

## `rosto/`

- `molde.py` veste e reduz a malha do MakeHuman e `exporta.py` grava os corpos do jogo. Precisa de `numpy`, `scipy` e do pacote `meshoptimizer` do npm.
- `rosto.py` monta cada rosto com as formas prontas do MakeHuman. Os pesos estão em `rostos.json` e `rosto_yuri.json`.
- `maos.py` cria mão solta, dedo em riste e punho.
- `compactar.py` encolhe corpos e animações sem perder nada.

Os arquivos do MakeHuman (CC0) são baixados à parte. Diga onde estão com `MAKEHUMAN=<pasta>` e, para os rostos, `MH_ALVOS=<targets.npz>`.

## `movimento/`

- `exporta.py` empacota corrida, chute, carrinho e defesa do Gameplay Football.
- `penalti.py` acrescenta o chute de pênalti captado com uma pessoa de verdade, com o pé de apoio travado no chão.
- `duplas.py` acrescenta os abraços captados com duas pessoas ao mesmo tempo.
- `bvh.py` lê as capturas da Carnegie Mellon. Diga onde estão com `CMU=<pasta>`.
