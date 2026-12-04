# Avvia Segniamo per provarla sul telefono con Expo Go (Android e iOS).
# Uso:  .\avvia-telefono.ps1          (telefono e PC sulla stessa rete Wi-Fi)
#       .\avvia-telefono.ps1 -Tunnel  (se il telefono non si collega)
param([switch]$Tunnel)

Set-Location $PSScriptRoot

# Expo SDK 58 richiede Node.js 22 o superiore
$portable = 'C:\Users\Andreo\AppData\Local\Temp\claude\dbde8a8c894913d9\e48daab5-52f5-4d44-b738-425c6d993fc9\scratchpad\node22\node-v22.21.1-win-x64'
$major = 0
try { $major = [int]((node -v) -replace '^v(\d+)\..*', '$1') } catch {}
if ($major -lt 22) {
    if (Test-Path "$portable\node.exe") {
        $env:Path = "$portable;$env:Path"
    } else {
        Write-Host "Serve Node.js 22 o superiore: scaricalo da https://nodejs.org e riprova." -ForegroundColor Red
        exit 1
    }
}

if (-not (Test-Path 'node_modules')) { npm install }

Write-Host ''
Write-Host 'Apri Expo Go sul telefono e inquadra il QR code qui sotto.' -ForegroundColor Green
Write-Host '  Android: dentro Expo Go tocca "Scan QR code"' -ForegroundColor Green
Write-Host '  iPhone:  usa la Fotocamera e tocca il link che compare' -ForegroundColor Green
Write-Host ''

if ($Tunnel) { npx expo start --tunnel } else { npx expo start --lan }
