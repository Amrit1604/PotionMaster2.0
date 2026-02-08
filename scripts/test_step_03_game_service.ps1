$ErrorActionPreference = 'Stop'

$sourceRoot = Join-Path $PSScriptRoot '..\backend\src'
$binRoot = Join-Path $PSScriptRoot '..\backend\bin'
$servicePath = Join-Path $sourceRoot 'game\GameService.java'

if (-not (Test-Path $servicePath)) {
  Write-Error "Missing GameService.java at $servicePath"
}

$javac = Get-Command javac -ErrorAction SilentlyContinue
if (-not $javac) {
  Write-Error 'javac not found. Install a JDK to run backend tests.'
}

if (-not (Test-Path $binRoot)) {
  New-Item -ItemType Directory -Path $binRoot | Out-Null
}

$javaFiles = Get-ChildItem -Path $sourceRoot -Filter *.java -Recurse | ForEach-Object { $_.FullName }

& $javac.Source -d $binRoot $javaFiles
if ($LASTEXITCODE -ne 0) {
  Write-Error 'Java compilation failed.'
}

Write-Host 'Step 1.1 GameService compile passed.'
