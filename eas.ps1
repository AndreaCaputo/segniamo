# Esegue i comandi EAS (Expo) con una versione di Node compatibile.
# Esempi:  .\eas.ps1 login      .\eas.ps1 build -p android --profile preview
Set-Location $PSScriptRoot
$portable = 'C:\Users\Andreo\AppData\Local\Temp\claude\dbde8a8c894913d9\e48daab5-52f5-4d44-b738-425c6d993fc9\scratchpad\node22\node-v22.21.1-win-x64'
$major = 0
try { $major = [int]((node -v) -replace '^v(\d+)\..*', '$1') } catch {}
if ($major -lt 22 -and (Test-Path "$portable\node.exe")) { $env:Path = "$portable;$env:Path" }
$cmd = @('--yes', 'eas-cli@latest') + $args
& npx.cmd $cmd
