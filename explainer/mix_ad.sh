#!/bin/sh
# Ad version: voiceover with a bleep over the swear word, effects and the music bed ducked under the voice.
# usage: ./mix_ad.sh video.mp4 voiceover.wav effects.wav music.wav out.mp4   (music.wav from: node render_music.js <dir>)
B0=8.42; B1=9.12   # bleep: "jebe mater" (word times 8.44-9.10 in src/scene.js)
ffmpeg -y -i "$1" -i "$2" -i "$3" -i "$4" -f lavfi -i "aevalsrc=0.16*sin(2*PI*1000*t)*between(t\,$B0\,$B1):s=48000:d=37.5" -filter_complex "\
[1:a]aresample=48000,volume=0:enable='between(t,$B0,$B1)',apad=whole_dur=37.5[vm];\
[vm][4:a]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-17:TP=-2,aresample=48000,asplit=3[v1][v2][v3];\
[2:a]apad=whole_dur=37.5,loudnorm=I=-26:TP=-4:LRA=20,aresample=48000[fx0];\
[fx0][v1]sidechaincompress=threshold=0.05:ratio=3:attack=10:release=250[fx];\
[3:a]apad=whole_dur=37.5,afade=t=in:st=0:d=0.4,afade=t=out:st=35.6:d=1.4,loudnorm=I=-27:TP=-6:LRA=15,aresample=48000[mu0];\
[mu0][v2]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=400[mu];\
[v3][fx][mu]amix=inputs=3:normalize=0:duration=longest,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,atrim=end=37,asetpts=PTS-STARTPTS[a]" \
-map 0:v -map "[a]" -c:v copy -c:a aac -b:a 160k "$5"
