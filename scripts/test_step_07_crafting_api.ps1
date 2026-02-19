$ErrorActionPreference = 'Stop'

$repoRoot = Join-Path $PSScriptRoot '..'
$backendPom = Join-Path $repoRoot 'backend\pom.xml'
$playerDataRoot = Join-Path $repoRoot 'playerdata'
$backendPlayerDataRoot = Join-Path $repoRoot 'backend\playerdata'

function Stop-BackendPortProcess {
  $listener = Get-NetTCPConnection -LocalPort 5050 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($listener) {
    Stop-Process -Id $listener.OwningProcess -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 1
  }
}

$mvn = Get-Command mvn -ErrorAction SilentlyContinue
if (-not $mvn) {
  Write-Error 'mvn not found. Install Maven to run backend tests.'
}

Stop-BackendPortProcess

$serverProcess = Start-Process -FilePath $mvn.Source -ArgumentList @('-f', $backendPom, 'spring-boot:run') -PassThru -NoNewWindow -WorkingDirectory $repoRoot

$baseUrl = 'http://localhost:5050/api'
$ready = $false
for ($i = 0; $i -lt 30; $i++) {
  try {
    Invoke-RestMethod -Method Get -Uri "$baseUrl/health" -TimeoutSec 2 | Out-Null
    $ready = $true
    break
  } catch {
    Start-Sleep -Seconds 1
  }
}

if (-not $ready) {
  throw 'Backend did not become ready in time.'
}

try {
  $username = "crafttest_$([Guid]::NewGuid().ToString('N').Substring(0, 8))"
  $password = 'testpass123'

  $registerBody = @{ username = $username; password = $password } | ConvertTo-Json
  Invoke-RestMethod -Method Post -Uri "$baseUrl/register" -Body $registerBody -ContentType 'application/json' | Out-Null

  $accountFile = Join-Path $playerDataRoot "$username.txt"
  if (-not (Test-Path $accountFile)) {
    $accountFile = Join-Path $backendPlayerDataRoot "$username.txt"
  }
  if (-not (Test-Path $accountFile)) {
    throw "Account file not found: $accountFile"
  }

  Add-Content -Path $accountFile -Value 'ingedientList=Moon Dust,Phoenix Feather'

  $loginBody = @{ username = $username; password = $password } | ConvertTo-Json
  $loginResponse = Invoke-RestMethod -Method Post -Uri "$baseUrl/login" -Body $loginBody -ContentType 'application/json'
  $authHeader = @{ Authorization = "Bearer $($loginResponse.token)" }

  $craftBody = @{ action = 'brew'; ingredient1 = 'Moon Dust'; ingredient2 = 'Phoenix Feather' } | ConvertTo-Json
  $craftResponse = Invoke-RestMethod -Method Post -Uri "$baseUrl/craft" -Body $craftBody -Headers $authHeader -ContentType 'application/json'

  if ($craftResponse.potionName -ne 'Invisibility Potion') { throw 'Crafting did not return expected potion.' }

  $inventory = Invoke-RestMethod -Method Get -Uri "$baseUrl/inventory" -Headers $authHeader
  if ($inventory.ingredients -contains 'Moon Dust') { throw 'Ingredient was not consumed.' }
  if ($inventory.ingredients -contains 'Phoenix Feather') { throw 'Ingredient was not consumed.' }

  $potions = Invoke-RestMethod -Method Get -Uri "$baseUrl/potions" -Headers $authHeader
  if ($potions.potions -notcontains 'Invisibility Potion') { throw 'Potion not persisted after crafting.' }

  $fileContents = Get-Content -Path $accountFile -Raw
  if ($fileContents -notmatch 'potions=') { throw 'Potions not saved to account file.' }

  Write-Host 'Step 2.1 crafting passed.'
} finally {
  if ($serverProcess -and !$serverProcess.HasExited) {
    Stop-Process -Id $serverProcess.Id -Force
  }
  Stop-BackendPortProcess
  $global:LASTEXITCODE = 0
}
