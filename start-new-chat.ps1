Write-Host "Starting BillEye Redesigned Chat System..." -ForegroundColor Green
Write-Host ""

Write-Host "Starting main server on port 3000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm start" -WindowStyle Normal

Write-Host "Waiting 3 seconds for main server to start..." -ForegroundColor Cyan
Start-Sleep -Seconds 3

Write-Host "Starting redesigned chat server on port 3001..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run chat" -WindowStyle Normal

Write-Host ""
Write-Host "Both servers are starting..." -ForegroundColor Green
Write-Host "Main Server: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Chat Server: http://localhost:3001" -ForegroundColor Cyan
Write-Host "New Chat Interface: http://localhost:3001/chat" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press any key to close this window..." -ForegroundColor Yellow
Read-Host
