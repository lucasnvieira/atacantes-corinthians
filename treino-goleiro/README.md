# Um goleiro que aprende a defender pênaltis

Uma rede neural pequena joga milhares de pênaltis contra batedores simulados e aprende, sozinha, quando esperar, para que lado saltar e quando ir na bola que viu. É o goleiro do jogo Camisa 9.

Tudo roda com o Node.js (testado na versão 22), sem instalar mais nada.

## Como o goleiro decide

A cada 1/30 de segundo ele escolhe uma entre dez ações: esperar, dar um passo para um lado, apostar em um de seis pontos do gol ou ir na bola vista.

Ele não sabe para onde a bola vai. Antes do chute, recebe uma pista imprecisa do corpo do batedor. A partir de 0,20 s depois do chute, vê a bola com um erro que diminui com o tempo. Esses limites vêm de estudos com goleiros de verdade, citados no começo de `amb.js`.

A rede tem 11 entradas, duas camadas de 24 neurônios e 11 saídas (dez ações e uma estimativa do resultado). O treino usa PPO, um método de aprendizado por reforço: o que terminou em defesa fica mais provável, o que terminou em gol, menos.

## Resultado

| Rodada do treino | Pênaltis defendidos |
|---|---|
| 20 | 17% |
| 40 | 25% |
| 240 | 34% |

A porcentagem conta só os chutes que foram no gol. Cada rodada tem 4.200 pênaltis. Medir com menos chutes muda o resultado em um ou dois pontos.

## Como rodar

```
node mede.js redes.json 1500             # compara as redes salvas com goleiros de regra fixa
node lados.js redes.json                 # quando e para que lado cada rede salta
node mapa.js redes.json 240 20000        # onde a rede da rodada 240 defende, em 12 x 5 quadrados do gol
node treina.js 240 4200 4 nova.json      # treina do zero em 4 processos
```

Os parâmetros de `treina.js` são: rodadas, pênaltis por rodada, processos e arquivo de saída.

## Arquivos

- `amb.js`: o pênalti, o batedor simulado e o que o goleiro vê e pode fazer.
- `rede.js`: a rede e o cálculo do gradiente, escritos à mão.
- `treina.js`: o treino.
- `mede.js`, `lados.js`, `mapa.js`: as medidas.
- `redes.json`: a curva do treino e as redes salvas em nove momentos.
- `batedores.json`: força, precisão, curva e calma dos dez batedores do jogo, de 0 a 1.
- `jogo_*.js`: as regras, o corpo e os movimentos do jogo, usados sem mudança.

## Limites

O batedor é simulado, então 34% não é uma previsão para goleiros de verdade. A rede só conhece este gol, esta bola e estes batedores.

Depois do salto, a mão corrige parte do caminho (55% da distância, no máximo 0,60 m para o lado e 0,45 m na altura) pela posição real da bola, sem erro de visão. Sem essa ajuda, a rede da rodada 240 defende 26%, e não 34%.

## Créditos

Parte dos movimentos vem do [Google Research Football](https://github.com/google-research/football), que usa as animações do Gameplay Football, em domínio público. A corrida e o chute do pênalti vêm do [acervo de movimentos da Carnegie Mellon](http://mocap.cs.cmu.edu/), criado com apoio da NSF (EIA-0196217).
