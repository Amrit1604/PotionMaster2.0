$ErrorActionPreference = 'Stop'

$repoRoot = Join-Path $PSScriptRoot '..'
$backendPom = Join-Path $repoRoot 'backend\pom.xml'
$servicePath = Join-Path $repoRoot 'backend\src\game\GameService.java'

if (-not (Test-Path $servicePath)) {
  Write-Error "Missing GameService.java at $servicePath"
}

$mvn = Get-Command mvn -ErrorAction SilentlyContinue
if (-not $mvn) {
  Write-Error 'mvn not found. Install Maven to run backend tests.'
}

& $mvn.Source -f $backendPom compile -q
if ($LASTEXITCODE -ne 0) {
  Write-Error 'Maven compilation failed.'
}

Write-Host 'Step 1.1 GameService compile passed (Maven).'
