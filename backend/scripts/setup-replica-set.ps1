# PowerShell script to set up MongoDB replica set on Windows
# Run this script as Administrator

Write-Host "🔧 MongoDB Replica Set Setup Script" -ForegroundColor Cyan
Write-Host ""

# Check if MongoDB is running
Write-Host "Checking if MongoDB is running..." -ForegroundColor Yellow
$mongoProcess = Get-Process -Name mongod -ErrorAction SilentlyContinue

if ($mongoProcess) {
    Write-Host "⚠️  MongoDB is currently running. Please stop it first." -ForegroundColor Yellow
    Write-Host "   You can stop it using: Stop-Service MongoDB (if running as service)" -ForegroundColor Yellow
    Write-Host "   Or: Get-Process mongod | Stop-Process" -ForegroundColor Yellow
    Write-Host ""
    $continue = Read-Host "Continue anyway? (y/n)"
    if ($continue -ne "y") {
        exit
    }
}

# Get MongoDB data directory
$defaultDataPath = "C:\data\db"
$dataPath = Read-Host "Enter MongoDB data directory path (default: $defaultDataPath)"
if ([string]::IsNullOrWhiteSpace($dataPath)) {
    $dataPath = $defaultDataPath
}

# Create data directory if it doesn't exist
if (-not (Test-Path $dataPath)) {
    Write-Host "Creating data directory: $dataPath" -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $dataPath -Force | Out-Null
}

# Get MongoDB port
$port = Read-Host "Enter MongoDB port (default: 27017)"
if ([string]::IsNullOrWhiteSpace($port)) {
    $port = "27017"
}

Write-Host ""
Write-Host "📋 Configuration:" -ForegroundColor Cyan
Write-Host "   Data Path: $dataPath"
Write-Host "   Port: $port"
Write-Host ""

# Start MongoDB with replica set
Write-Host "Starting MongoDB with replica set configuration..." -ForegroundColor Yellow
Write-Host "   Command: mongod --replSet rs0 --port $port --dbpath `"$dataPath`"" -ForegroundColor Gray
Write-Host ""
Write-Host "⚠️  Please run this command in a separate terminal window:" -ForegroundColor Yellow
Write-Host "   mongod --replSet rs0 --port $port --dbpath `"$dataPath`"" -ForegroundColor White
Write-Host ""
Write-Host "Then, in another terminal, run:" -ForegroundColor Yellow
Write-Host "   mongosh" -ForegroundColor White
Write-Host "   rs.initiate()" -ForegroundColor White
Write-Host "   rs.status()" -ForegroundColor White
Write-Host ""

# Alternative: Try to start MongoDB automatically
$startAuto = Read-Host "Would you like to start MongoDB automatically? (y/n)"
if ($startAuto -eq "y") {
    Write-Host "Starting MongoDB..." -ForegroundColor Yellow
    Start-Process mongod -ArgumentList "--replSet", "rs0", "--port", $port, "--dbpath", "`"$dataPath`"" -WindowStyle Normal
    
    Write-Host "Waiting 5 seconds for MongoDB to start..." -ForegroundColor Yellow
    Start-Sleep -Seconds 5
    
    Write-Host "Initializing replica set..." -ForegroundColor Yellow
    $initScript = "rs.initiate()"
    mongosh --quiet --eval $initScript
    
    Write-Host ""
    Write-Host "✅ Replica set setup complete!" -ForegroundColor Green
    Write-Host "   Verify with: mongosh --eval `"rs.status()`"" -ForegroundColor Gray
} else {
    Write-Host "✅ Please follow the manual steps above to complete the setup." -ForegroundColor Green
}

Write-Host ""
Write-Host "📚 For more information, see: https://pris.ly/d/mongodb-replica-set" -ForegroundColor Cyan

