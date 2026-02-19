$ErrorActionPreference = 'Stop'

$repoRoot = Join-Path $PSScriptRoot '..'
$backendPom = Join-Path $repoRoot 'backend\pom.xml'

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
  $username = "statstest_$([Guid]::NewGuid().ToString('N').Substring(0, 8))"
  $password = 'testpass123'

  $registerBody = @{ username = $username; password = $password } | ConvertTo-Json
  Invoke-RestMethod -Method Post -Uri "$baseUrl/register" -Body $registerBody -ContentType 'application/json' | Out-Null

  $loginBody = @{ username = $username; password = $password } | ConvertTo-Json
  $loginResponse = Invoke-RestMethod -Method Post -Uri "$baseUrl/login" -Body $loginBody -ContentType 'application/json'
  $authHeader = @{ Authorization = "Bearer $($loginResponse.token)" }

  $syncBody = @{ credits = 250; health = 80; defeatedMonsters = 9 } | ConvertTo-Json
  $syncResponse = Invoke-RestMethod -Method Post -Uri "$baseUrl/stats/sync" -Body $syncBody -Headers $authHeader -ContentType 'application/json'

  if ($syncResponse.credits -ne 250) { throw 'Credits sync failed.' }
  if ($syncResponse.health -ne 80) { throw 'Health sync failed.' }
  if ($syncResponse.defeatedMonsters -ne 9) { throw 'Defeated monsters sync failed.' }

  $statsResponse = Invoke-RestMethod -Method Get -Uri "$baseUrl/stats" -Headers $authHeader
  if ($statsResponse.credits -ne 250) { throw 'Stats credits mismatch.' }
  if ($statsResponse.health -ne 80) { throw 'Stats health mismatch.' }
  if ($statsResponse.defeatedMonsters -ne 9) { throw 'Stats defeated monsters mismatch.' }

  Write-Host 'Step 1.4 stats sync passed.'
} finally {
  if ($serverProcess -and !$serverProcess.HasExited) {
    Stop-Process -Id $serverProcess.Id -Force
  }
  Stop-BackendPortProcess
  $global:LASTEXITCODE = 0
}
