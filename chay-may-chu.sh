#!/bin/sh
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null || { echo "Chưa có Node.js. Tải bản LTS ở https://nodejs.org rồi chạy lại."; exit 1; }
[ -d node_modules/ws ] || npm install --omit=dev
echo "Đừng đóng cửa sổ này khi đang chơi."
exec node server.js
