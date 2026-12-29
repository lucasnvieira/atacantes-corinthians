#!/bin/bash
# voz limpa + trilha que abaixa quando alguém fala, em -14 LUFS
set -e
A=$(python3 -c "import json;T=json.load(open('tempos.json'));print(f\"between(t,{T['tit']['ini']},{T['tit']['fim']-.3})+gte(t,{T['fim']['ini']-1})\")")
ffmpeg -y -loglevel error -i voz.wav -i trilha.wav -filter_complex "[0:a]aformat=channel_layouts=mono,highpass=f=75,equalizer=f=240:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.1:g=2,acompressor=threshold=-18dB:ratio=2:attack=8:release=120:makeup=2,aformat=channel_layouts=stereo,asplit[v][k];[1:a]aformat=channel_layouts=stereo,volume='.36+.44*($A)':eval=frame[m];[m][k]sidechaincompress=threshold=0.03:ratio=3:attack=80:release=700[mb];[v][mb]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.89[o]" -map "[o]" -ar 48000 mix0.wav
J=$(ffmpeg -hide_banner -i mix0.wav -af loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i mix0.wav -af "loudnorm=I=-14:TP=-1.2:LRA=11:linear=true:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset)" -ar 48000 mix.wav
ffmpeg -hide_banner -i mix.wav -af ebur128 -f null - 2>&1 | grep -A12 Summary | grep -E "I:|LRA:"
