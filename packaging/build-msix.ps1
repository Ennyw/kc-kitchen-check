# Builds dist\KC.msix from the PyInstaller output in dist\KC, for the Microsoft Store (which signs it).
# With -TestSign it is also signed with a throwaway certificate, installed, run once through its
# command-line alias (--selftest) and removed again, so a broken package fails the build here.
param([Parameter(Mandatory)][string]$Version, [string]$Name, [string]$Publisher, [string]$PublisherName, [switch]$TestSign)
$ErrorActionPreference = 'Stop'
if (-not $Name) { $Name = 'KCKitchenCheck.Test' }
if (-not $Publisher) { $Publisher = 'CN=KC Kitchen Check Test' }
if (-not $PublisherName) { $PublisherName = 'KC Kitchen Check' }
# the Store needs four numbers with the last one 0
$n = @([regex]::Matches($Version, '\d+') | Select-Object -First 3 | ForEach-Object { $_.Value })
while ($n.Count -lt 3) { $n += '0' }
$v = ($n -join '.') + '.0'

$kit = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\bin\*\x64\makeappx.exe" | Sort-Object FullName -Descending | Select-Object -First 1
if (-not $kit) { throw 'makeappx.exe not found (Windows SDK)' }
$bin = Split-Path $kit.FullName
$stage = Join-Path $env:RUNNER_TEMP 'msix'
Remove-Item $stage -Recurse -Force -ErrorAction SilentlyContinue
Copy-Item dist\KC $stage -Recurse
Copy-Item packaging\msix\Assets "$stage\Assets" -Recurse
$esc = { param($s) [Security.SecurityElement]::Escape($s) }
(Get-Content packaging\msix\AppxManifest.xml -Raw).Replace('@@NAME@@', (& $esc $Name)).Replace('@@PUBLISHER@@', (& $esc $Publisher)).
  Replace('@@PUBLISHER_NAME@@', (& $esc $PublisherName)).Replace('@@VERSION@@', $v) | Set-Content "$stage\AppxManifest.xml" -Encoding utf8
& "$bin\makeappx.exe" pack /d $stage /p dist\KC.msix /o
if ($LASTEXITCODE) { throw "makeappx failed ($LASTEXITCODE)" }
Write-Host "Built dist\KC.msix $Name $v"

if (-not $TestSign) { return }
$cert = New-SelfSignedCertificate -Type Custom -Subject $Publisher -KeyUsage DigitalSignature -FriendlyName 'KC test' `
  -CertStoreLocation Cert:\CurrentUser\My -TextExtension @('2.5.29.37={text}1.3.6.1.5.5.7.3.3', '2.5.29.19={text}')
$pfx = Join-Path $env:RUNNER_TEMP 'kc-test.pfx'; $pw = ConvertTo-SecureString -String 'kc-test' -Force -AsPlainText
Export-PfxCertificate -Cert $cert -FilePath $pfx -Password $pw | Out-Null
Import-PfxCertificate -FilePath $pfx -CertStoreLocation Cert:\LocalMachine\TrustedPeople -Password $pw | Out-Null
$test = Join-Path $env:RUNNER_TEMP 'KC-test.msix'
Copy-Item dist\KC.msix $test
& "$bin\signtool.exe" sign /fd SHA256 /f $pfx /p kc-test $test
if ($LASTEXITCODE) { throw "signtool failed ($LASTEXITCODE)" }
Add-AppxPackage $test
$alias = Join-Path $env:LOCALAPPDATA 'Microsoft\WindowsApps\kc-kitchen-check.exe'
$env:KC_PORT = '47902'; $env:KC_EXPECT_PACKAGED = '1'
$p = Start-Process $alias -ArgumentList '--selftest' -PassThru
if (-not $p.WaitForExit(120000)) { Stop-Process -Id $p.Id -Force; throw 'the packaged app did not finish its self-test' }
$code = $p.ExitCode
Get-AppxPackage $Name | Remove-AppxPackage
if ($code -ne 0) { throw "the packaged app's self-test failed (exit $code)" }
Write-Host 'The MSIX installs, runs as a packaged app and serves KC'
