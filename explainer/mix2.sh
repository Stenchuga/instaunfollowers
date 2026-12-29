#!/bin/sh
D=${D:-37}; D_PAD=$(python3 -c "print($D+0.5)")
# Mix: voiceover on top, effects ducked under it. Both tracks are padded to the full video length first,
# otherwise loudnorm/sidechain cut the audio when the voice ends.
# usage: ./mix.sh video.mp4 voiceover.wav effects.wav out.mp4   (video and effects come from: node render.js <dir>)
ffmpeg -loglevel error -y -i "$1" -i "$2" -i "$3" -filter_complex "[1:a]aresample=48000,apad=whole_dur=$D_PAD,loudnorm=I=-17:TP=-2,aresample=48000,asplit=2[v1][v2];[2:a]apad=whole_dur=$D_PAD,loudnorm=I=-26:TP=-4:LRA=20,aresample=48000[fx0];[fx0][v1]sidechaincompress=threshold=0.05:ratio=3:attack=10:release=250[fx];[v2][fx]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,atrim=end=$D,asetpts=PTS-STARTPTS[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 160k "$4"
