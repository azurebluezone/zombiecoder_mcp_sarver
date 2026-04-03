# ZombieCoder - Quick Fix Script

Write-Host "=== Stopping processes on port 8000 ===" -ForegroundColor Cyan

# Find process using port 8000
$processInfo = netstat -ano | findstr ":8000" | findstr "LISTENING"

if ($processInfo) {
    Write-Host "Found process on port 8000:" -ForegroundColor Yellow
    Write-Host $processInfo
    
    # Extract PID
    $pid = ($processInfo -split '\s+')[-1]
    Write-Host "`nProcess ID (PID): $pid" -ForegroundColor Green
    
    # Get process name
    $process = Get-Process -Id $pid -ErrorAction SilentlyContinue
    if ($process) {
        Write-Host "Process Name: $($process.ProcessName)" -ForegroundColor Green
    }
    
    $choice = Read-Host "`nDo you want to kill this process? (y/n)"
    if ($choice -eq 'y' -or $choice -eq 'Y') {
        Stop-Process -Id $pid -Force
        Write-Host "Process killed successfully!" -ForegroundColor Green
    } else {
        Write-Host "Process not killed. You can manually stop it or use a different port." -ForegroundColor Yellow
    }
} else {
    Write-Host "No process found on port 8000" -ForegroundColor Green
}

Write-Host "`n=== Starting ZombieCoder Server ===" -ForegroundColor Cyan
Set-Location home/sahon/zombie/\server
node dist/index.js
