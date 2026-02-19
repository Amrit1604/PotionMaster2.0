$ErrorActionPreference = 'Stop'

$repoRoot = Join-Path $PSScriptRoot '..'
$frontendRoot = Join-Path $repoRoot 'frontend'

if (-not (Test-Path $frontendRoot)) {
  Write-Error "Frontend folder not found at $frontendRoot"
}

Push-Location $frontendRoot
try {
  if (-not (Test-Path (Join-Path $frontendRoot 'node_modules'))) {
    npm install | Out-Host
  }

  npm run build | Out-Host
  if ($LASTEXITCODE -ne 0) {
    Write-Error 'Frontend build failed.'
  }

  Write-Host 'Step 3.1 UI routing build passed.'
} finally {
  Pop-Location
}
