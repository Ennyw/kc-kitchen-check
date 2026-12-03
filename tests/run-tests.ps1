# Runs tests/test.html in headless Edge (or Chrome) and prints the results.
# Usage, from the repo folder:   powershell -ExecutionPolicy Bypass -File tests\run-tests.ps1
# Exit code 0 when every test passes, 1 otherwise.
param([int]$Port = 8799, [int]$TimeoutSec = 120)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot

$browser = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe"
) | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $browser) { Write-Error 'Edge or Chrome is needed to run the tests.' }

$profile = Join-Path ([IO.Path]::GetTempPath()) ("kc-tests-" + [Guid]::NewGuid())
New-Item -ItemType Directory -Force $profile | Out-Null
$resultFile = Join-Path $profile 'result.json'

# a tiny static server on localhost, in the background; the test page POSTs its results to /__result
$server = Start-Job -ArgumentList $root, $Port, $resultFile -ScriptBlock {
  param($root, $port, $resultFile)
  $l = New-Object System.Net.HttpListener
  $l.Prefixes.Add("http://localhost:$port/"); $l.Start()
  $types = @{ '.html' = 'text/html; charset=utf-8'; '.png' = 'image/png'; '.json' = 'application/json'; '.ico' = 'image/x-icon' }
  $full = [IO.Path]::GetFullPath($root)
  while ($l.IsListening) {
    $c = $l.GetContext()
    $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/'))
    if ($c.Request.HttpMethod -eq 'POST' -and $p -eq '__result') {
      $body = (New-Object IO.StreamReader($c.Request.InputStream, [Text.Encoding]::UTF8)).ReadToEnd()
      [IO.File]::WriteAllText($resultFile, $body, [Text.Encoding]::UTF8)
      $c.Response.Close(); continue
    }
    $f = [IO.Path]::GetFullPath((Join-Path $root $p))
    if ($f.StartsWith($full) -and (Test-Path $f -PathType Leaf)) {
      $b = [IO.File]::ReadAllBytes($f)
      $t = $types[[IO.Path]::GetExtension($f)]; if (-not $t) { $t = 'application/octet-stream' }
      $c.Response.ContentType = $t; $c.Response.Headers.Add('Cache-Control', 'no-store')
      $c.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $c.Response.StatusCode = 404 }
    $c.Response.Close()
  }
}

$code = 1
try {
  for ($i = 0; $i -lt 40; $i++) {
    try { Invoke-WebRequest -UseBasicParsing "http://localhost:$Port/tests/test.html" -TimeoutSec 2 | Out-Null; break } catch { Start-Sleep -Milliseconds 250 }
  }
  $args = @('--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', "--user-data-dir=$profile",
    "http://localhost:$Port/tests/test.html?ci")
  Start-Process -FilePath $browser -ArgumentList $args -WindowStyle Hidden | Out-Null
  $sw = [Diagnostics.Stopwatch]::StartNew()
  while (-not (Test-Path $resultFile) -and $sw.Elapsed.TotalSeconds -lt $TimeoutSec) { Start-Sleep -Milliseconds 300 }
  if (-not (Test-Path $resultFile)) { Write-Host "The tests did not finish within $TimeoutSec s." -ForegroundColor Red }
  else {
    $r = [IO.File]::ReadAllText($resultFile) | ConvertFrom-Json
    foreach ($t in $r.results) {
      if ($t.ok) { Write-Host ("  PASS  " + $t.name + $(if ($t.note) { "  ($($t.note))" } else { '' })) -ForegroundColor Green }
      else { Write-Host ("  FAIL  " + $t.name + ": " + $t.err) -ForegroundColor Red }
    }
    if ($r.failed) { Write-Host "$($r.failed) of $($r.passed + $r.failed) failed" -ForegroundColor Red }
    else { Write-Host "All $($r.passed) tests passed" -ForegroundColor Green; $code = 0 }
  }
} finally {
  Get-CimInstance Win32_Process -Filter "Name='msedge.exe' OR Name='chrome.exe'" |
    Where-Object { $_.CommandLine -like "*$profile*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Stop-Job $server -ErrorAction SilentlyContinue; Remove-Job $server -Force -ErrorAction SilentlyContinue
  Start-Sleep -Milliseconds 500
  Remove-Item -Recurse -Force $profile -ErrorAction SilentlyContinue
}
exit $code
