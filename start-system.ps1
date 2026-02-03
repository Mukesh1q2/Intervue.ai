
Write-Host "🚀 Starting Intervue AI System..." -ForegroundColor Cyan

# 1. Install Python Dependencies
Write-Host "📦 Checking Python Dependencies..." -ForegroundColor Yellow
pip install -r requirements.txt
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install Python dependencies. Please check your python setup." -ForegroundColor Red
    exit
}

# 2. Start Python Backend (New Window)
Write-Host "🎤 Starting Voice Backend (Port 8000)..." -ForegroundColor Green
Start-Process -FilePath "python" -ArgumentList "python/tts_server.py" -NoNewWindow:$false

# 3. Start Next.js Frontend (Current Window)
Write-Host "🌐 Starting Web Frontend (Port 3000)..." -ForegroundColor Green
npm run dev
