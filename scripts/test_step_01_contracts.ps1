$ErrorActionPreference = 'Stop'

$contractPath = Join-Path $PSScriptRoot '..\docs\api-contract.json'

if (-not (Test-Path $contractPath)) {
  Write-Error "Missing api-contract.json at $contractPath"
}

$contract = Get-Content $contractPath -Raw | ConvertFrom-Json

if (-not $contract.service) { Write-Error 'service is required' }
if (-not $contract.version) { Write-Error 'version is required' }
if (-not $contract.baseUrl) { Write-Error 'baseUrl is required' }
if (-not $contract.auth) { Write-Error 'auth is required' }

$endpoints = $contract.endpoints
if (-not $endpoints) { Write-Error 'endpoints list is required' }

$requiredFields = @('path','method','authRequired','request','response')

foreach ($endpoint in $endpoints) {
  foreach ($field in $requiredFields) {
    if (-not ($endpoint.PSObject.Properties.Name -contains $field)) {
      Write-Error "Endpoint missing required field: $field"
    }
  }
}

Write-Host 'Step 0.1 contract validation passed.'
