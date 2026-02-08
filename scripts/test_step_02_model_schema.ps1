$ErrorActionPreference = 'Stop'

$glossaryPath = Join-Path $PSScriptRoot '..\docs\model-glossary.json'

if (-not (Test-Path $glossaryPath)) {
  Write-Error "Missing model-glossary.json at $glossaryPath"
}

$glossary = Get-Content $glossaryPath -Raw | ConvertFrom-Json

if (-not $glossary.version) { Write-Error 'version is required' }
if (-not $glossary.models) { Write-Error 'models is required' }

$requiredModels = @('Player','Inventory','QuestLedger','CombatSummary','CraftingAction')
foreach ($modelName in $requiredModels) {
  if (-not ($glossary.models.PSObject.Properties.Name -contains $modelName)) {
    Write-Error "Missing model: $modelName"
  }
}

Write-Host 'Step 0.2 model glossary validation passed.'
