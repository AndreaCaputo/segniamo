# Esegue i comandi EAS (Expo) con una versione di Node compatibile.
# Esempi:  .\eas.ps1 login      .\eas.ps1 build -p android --profile preview
Set-Location $PSScriptRoot
$major = 0
try { $major = [int]((node -v) -replace '^v(\d+)\..*', '$1') } catch {}
if ($major -lt 22) { Write-Host "Serve Node.js 22 o superiore: https://nodejs.org" -ForegroundColor Red; exit 1 }
$cmd = @('--yes', 'eas-cli@latest') + $args
& npx.cmd $cmd
