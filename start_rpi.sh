#!/usr/bin/env bash
set -e

cd "$(dirname "$0")"

export PORT=1964
PID_FILE=".server_1964.pid"
LOG_FILE="server.log"

if [ "$1" = "stop" ] || [ "$1" = "--stop" ]; then
  if [ -f "$PID_FILE" ]; then
    PID=$(cat "$PID_FILE")
    if kill -0 "$PID" 2>/dev/null; then
      kill "$PID"
      echo "서버를 종료했습니다. (PID: $PID)"
    fi
    rm -f "$PID_FILE"
  else
    pkill -f "node server.js" 2>/dev/null && echo "실행 중인 서버를 종료했습니다." || echo "실행 중인 서버가 없습니다."
  fi
  exit 0
fi

if ! command -v node >/dev/null 2>&1; then
  echo "[오류] Node.js가 설치되어 있지 않습니다."
  echo "설치 명령어: sudo apt update && sudo apt install -y nodejs npm"
  exit 1
fi

if [ ! -d "node_modules/ws" ]; then
  echo "필수 패키지(ws)를 설치합니다..."
  npm install --omit=dev
fi

if [ "$1" = "bg" ] || [ "$1" = "--bg" ]; then
  nohup node server.js > "$LOG_FILE" 2>&1 &
  echo $! > "$PID_FILE"
  echo "백그라운드에서 게임 서버가 시작되었습니다! (포트: $PORT, PID: $(cat "$PID_FILE"))"
  echo "접속 주소 확인: cat $LOG_FILE"
  echo "종료 방법: ./start_rpi.sh stop"
  exit 0
fi

echo "라즈베리파이 멀티플레이 게임 서버를 시작합니다... (포트: $PORT)"
exec node server.js
