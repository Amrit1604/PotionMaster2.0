$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
$backendSrc = Join-Path $repoRoot 'backend\src'
$backendBin = Join-Path $repoRoot 'backend\bin'
$frontendRoot = Join-Path $repoRoot 'frontend'

$javac = Get-Command javac -ErrorAction SilentlyContinue
$java = Get-Command java -ErrorAction SilentlyContinue
if (-not $javac -or -not $java) {
  Write-Error 'javac/java not found. Install a JDK to run the backend.'
}

if (-not (Test-Path $backendBin)) {
  New-Item -ItemType Directory -Path $backendBin | Out-Null
}

$javaFiles = Get-ChildItem -Path $backendSrc -Filter *.java -Recurse | ForEach-Object { $_.FullName }
& $javac.Source -d $backendBin $javaFiles
if ($LASTEXITCODE -ne 0) {
  Write-Error 'Backend compilation failed.'
}

Start-Process -FilePath $java.Source -ArgumentList @('-cp', $backendBin, 'main.PotionMasterServer') -WorkingDirectory $repoRoot | Out-Null

if (-not (Test-Path (Join-Path $frontendRoot 'node_modules'))) {
  Push-Location $frontendRoot
  try {
    npm install | Out-Host
  } finally {
    Pop-Location
  }
}

Start-Process -FilePath 'powershell' -ArgumentList @(
  '-NoProfile',
  '-Command',
  "Set-Location -Path '$frontendRoot'; npm run dev"
) | Out-Null

Write-Host 'Backend API running at http://localhost:5050/api'
Write-Host 'Frontend dev server starting at http://localhost:5173'
