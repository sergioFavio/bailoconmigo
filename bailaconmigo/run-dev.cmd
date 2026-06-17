@echo off
cd /d "%~dp0"
"D:\Program Files\nodejs\node.exe" ".\node_modules\vite\bin\vite.js" dev --port 3000 > dev-server.out.log 2> dev-server.err.log
