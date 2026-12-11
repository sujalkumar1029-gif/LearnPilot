# LearnPilot Application Launcher Script
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "        LEARNPILOT 2.0 — AI LEARNING ENGINE               " -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

# Start Backend Server
Write-Host "[1/2] Starting FastAPI Backend on http://localhost:8000..." -ForegroundColor Green
$backendJob = Start-Job -ScriptBlock {
    param($root)
    Set-Location -Path "$root\backend"
    python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
} -ArgumentList $PSScriptRoot

# Start Frontend Server in Production Mode with precompiled CSS
Write-Host "[2/2] Building & Starting Next.js Frontend on http://localhost:3000..." -ForegroundColor Green
$frontendJob = Start-Job -ScriptBlock {
    param($root)
    Set-Location -Path "$root\frontend"
    npm run dev
} -ArgumentList $PSScriptRoot

Write-Host ""
Write-Host "LearnPilot 2.0 is now running!" -ForegroundColor Yellow
Write-Host "  • Frontend UI: http://localhost:3000" -ForegroundColor White
Write-Host "  • Backend API Docs: http://localhost:8000/docs" -ForegroundColor White
Write-Host "  • Backend Health: http://localhost:8000/health" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C or stop jobs to shutdown." -ForegroundColor Gray
