# Tests the Windows packages the way a person on a locked-down PC would use them:
# the per-user installer (no admin), the portable zip downloaded from the web (with the "came from the
# internet" mark on every file), KC opened from inside the zip, and uninstalling (records kept).
# Run by .github/workflows/release.yml after the build. KC.exe --selftest serves the app without a window.
param([Parameter(Mandatory)][string]$Setup, [Parameter(Mandatory)][string]$Zip)
$ErrorActionPreference = 'Stop'
$env:KC_PORT = '47901'                     # leave the real port alone
$appId = '{B4E2A6C1-7F3D-4C59-8E21-3A9D6F0C5B72}_is1'
$app = Join-Path $env:LOCALAPPDATA 'Programs\KC Kitchen Check'
$data = Join-Path $env:LOCALAPPDATA 'KC Kitchen Check'
$fails = 0
function Check($ok, $what) { if ($ok) { Write-Host "  PASS  $what" } else { Write-Host "  FAIL  $what"; $script:fails++ } }
# a stuck program (an error dialog nobody can click) fails the check instead of hanging the build
# Started directly (not through the shell), so Windows' "downloaded from the internet" prompt for the
# portable copy can't wait for a click: what's tested is that every file still loads with the mark on it.
function Run($exe, [string[]]$argv, [int]$secs = 120) {
  $si = New-Object System.Diagnostics.ProcessStartInfo $exe
  $si.UseShellExecute = $false
  foreach ($a in $argv) { $si.ArgumentList.Add($a) }
  $p = [System.Diagnostics.Process]::Start($si)
  if (-not $p.WaitForExit($secs * 1000)) { Write-Host "  timed out: $exe $argv"; Stop-Process -Id $p.Id -Force; return -1 }
  $p.ExitCode
}

Write-Host 'Installer'
$code = Run $Setup @('/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART', '/NOLAUNCH=1', "/LOG=$env:RUNNER_TEMP\install.log")
Check ($code -eq 0) "installs silently (exit $code)"
Check (Test-Path "$app\KC.exe") 'installed for this user only, under AppData\Local\Programs'
Check (Test-Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\$appId") 'listed in Apps for this user'
Check (-not (Test-Path "HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\$appId")) 'nothing written for all users'
Check (-not (Test-Path "$app\KC-portable.txt")) 'the installed copy is not marked portable'
Check ((Run "$app\KC.exe" @('--selftest')) -eq 0) 'the installed copy serves the app'

Write-Host 'Portable zip'
$p = Join-Path $env:RUNNER_TEMP 'portable'
Copy-Item $Zip "$env:RUNNER_TEMP\dl.zip"
Set-Content -Path "$env:RUNNER_TEMP\dl.zip" -Stream Zone.Identifier -Value "[ZoneTransfer]`r`nZoneId=3"
Expand-Archive "$env:RUNNER_TEMP\dl.zip" -DestinationPath $p -Force
# File Explorer copies the internet mark onto every extracted file; do the same
Get-ChildItem $p -Recurse -File | ForEach-Object { Set-Content -Path $_.FullName -Stream Zone.Identifier -Value "[ZoneTransfer]`r`nZoneId=3" }
Check (Test-Path "$p\KC\KC-portable.txt") 'the zip carries its instructions'
Check ((Run "$p\KC\KC.exe" @('--selftest')) -eq 0) 'runs from the extracted folder, internet mark and all'

Write-Host 'Opened from inside the zip'
# File Explorer runs it from a temporary copy in a folder named like Temp1_KC-portable.zip
$z = Join-Path $env:TEMP 'Temp1_KC-portable.zip\KC'
New-Item -ItemType Directory -Force (Split-Path $z) | Out-Null
Copy-Item "$p\KC" (Split-Path $z) -Recurse -Force
Check ((Run "$z\KC.exe" @('--selftest')) -eq 2) 'says to extract the zip first, instead of failing'

Write-Host 'Uninstall'
Get-Process KC -ErrorAction SilentlyContinue | Stop-Process -Force
$code = Run "$app\unins000.exe" @('/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART')
for ($i = 0; $i -lt 60 -and (Test-Path "$app\KC.exe"); $i++) { Start-Sleep 1 }   # the uninstaller finishes from a copy of itself
Check (-not (Test-Path "$app\KC.exe")) 'removes the app'
Check (Test-Path $data) 'keeps the records folder'

if ($fails) { Write-Host "$fails check(s) failed"; Get-Content "$env:RUNNER_TEMP\install.log" -ErrorAction SilentlyContinue | Select-Object -Last 40; exit 1 }
Write-Host 'All Windows package checks passed'
