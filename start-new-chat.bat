@echo off
echo Starting BillEye Redesigned Chat System...
echo.

echo Starting main server on port 3000...
start "BillEye Main Server" cmd /k "npm start"

echo Waiting 3 seconds for main server to start...
timeout /t 3 /nobreak > nul

echo Starting redesigned chat server on port 3001...
start "BillEye Chat Server" cmd /k "npm run chat"

echo.
echo Both servers are starting...
echo Main Server: http://localhost:3000
echo Chat Server: http://localhost:3001
echo New Chat Interface: http://localhost:3001/chat
echo.
echo Press any key to close this window...
pause > nul
