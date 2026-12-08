#!/bin/bash
# 대화체로 들리게 후처리: 긴 쉼 압축 + 속도 조정. 사용: post_voice.sh <입력 mp3> <출력 mp3> [tempo=1.15]
# (tempo 는 대사별로 다르게 줄 수 있다. 원본은 raw/ 에 보관)
in="$1"; out="$2"; t="${3:-1.15}"
ffmpeg -y -v error -i "$in" -af "silenceremove=stop_periods=-1:stop_duration=0.5:stop_threshold=-45dB:stop_silence=0.2,atempo=$t" -b:a 128k "$out"
