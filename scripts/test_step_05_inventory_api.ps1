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
  $username = "invtest_$([Guid]::NewGuid().ToString('N').Substring(0, 8))"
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

  Add-Content -Path $accountFile -Value 'ingedientList=Mandrake Root,Dragon Scale'
  Add-Content -Path $accountFile -Value 'defeatedMonsters=3'

  $loginBody = @{ username = $username; password = $password } | ConvertTo-Json
  $loginResponse = Invoke-RestMethod -Method Post -Uri "$baseUrl/login" -Body $loginBody -ContentType 'application/json'

  $authHeader = @{ Authorization = "Bearer $($loginResponse.token)" }
  $inventory = Invoke-RestMethod -Method Get -Uri "$baseUrl/inventory" -Headers $authHeader

  if (-not $inventory.ingredients) { throw 'Inventory did not return ingredients.' }
  if ($inventory.ingredients.Count -lt 2) { throw 'Inventory ingredients missing expected entries.' }

  Invoke-RestMethod -Method Post -Uri "$baseUrl/logout" -Headers $authHeader | Out-Null

  $fileContents = Get-Content -Path $accountFile -Raw
  if ($fileContents -notmatch 'ingedientList=') { throw 'ingedientList not persisted on logout.' }
  if ($fileContents -notmatch 'defeatedMonsters=') { throw 'defeatedMonsters not persisted on logout.' }

  Write-Host 'Step 1.3 inventory persistence passed.'
} finally {
  if ($serverProcess -and !$serverProcess.HasExited) {
    Stop-Process -Id $serverProcess.Id -Force
  }
  Stop-BackendPortProcess
  $global:LASTEXITCODE = 0
}
