# VoiceUIService 1.1 Debug Script
Write-Host "🔍 VoiceUIService 1.1 Debug Script" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan

# Check if dotnet process is running
Write-Host "`n1. Checking dotnet processes..." -ForegroundColor Yellow
$dotnetProcesses = Get-Process | Where-Object {$_.ProcessName -like "*dotnet*"}
if ($dotnetProcesses) {
    Write-Host "✅ Found dotnet processes:" -ForegroundColor Green
    $dotnetProcesses | Format-Table ProcessName, Id, CPU
} else {
    Write-Host "❌ No dotnet processes found" -ForegroundColor Red
}

# Check port binding
Write-Host "`n2. Checking port 5052..." -ForegroundColor Yellow
$port5052 = netstat -an | Select-String ":5052"
if ($port5052) {
    Write-Host "✅ Port 5052 is in use:" -ForegroundColor Green
    $port5052
} else {
    Write-Host "❌ Port 5052 is not in use" -ForegroundColor Red
}

# Test HTTP connectivity
Write-Host "`n3. Testing HTTP connectivity..." -ForegroundColor Yellow
$urls = @(
    "http://localhost:5052/health",
    "http://127.0.0.1:5052/health"
)

foreach ($url in $urls) {
    Write-Host "Testing: $url" -ForegroundColor Gray
    try {
        $response = Invoke-WebRequest -Uri $url -Method GET -TimeoutSec 5
        Write-Host "✅ Success: $url" -ForegroundColor Green
        Write-Host "Response: $($response.Content)" -ForegroundColor Gray
    } catch {
        Write-Host "❌ Failed: $url" -ForegroundColor Red
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Check Windows Firewall
Write-Host "`n4. Checking Windows Firewall..." -ForegroundColor Yellow
$firewallRules = Get-NetFirewallRule | Where-Object {$_.DisplayName -like "*dotnet*" -or $_.DisplayName -like "*5052*"}
if ($firewallRules) {
    Write-Host "✅ Found firewall rules:" -ForegroundColor Green
    $firewallRules | Format-Table DisplayName, Enabled, Direction
} else {
    Write-Host "⚠️ No specific firewall rules found for dotnet/5052" -ForegroundColor Yellow
}

Write-Host "`n🔍 Debug complete!" -ForegroundColor Cyan
