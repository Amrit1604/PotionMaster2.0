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
  $username = "testuser_$([Guid]::NewGuid().ToString('N').Substring(0, 8))"
  $password = 'testpass123'

  $registerBody = @{ username = $username; password = $password } | ConvertTo-Json
  try {
    Invoke-RestMethod -Method Post -Uri "$baseUrl/register" -Body $registerBody -ContentType 'application/json' | Out-Null
  } catch {
    throw "Registration failed: $($_.Exception.Message)"
  }

  $loginBody = @{ username = $username; password = $password } | ConvertTo-Json
  $loginResponse = Invoke-RestMethod -Method Post -Uri "$baseUrl/login" -Body $loginBody -ContentType 'application/json'

  if (-not $loginResponse.token) { throw 'Login did not return token' }
  if (-not $loginResponse.expiresAt) { throw 'Login did not return expiresAt' }

  $authHeader = @{ Authorization = "Bearer $($loginResponse.token)" }
  Invoke-RestMethod -Method Get -Uri "$baseUrl/profile" -Headers $authHeader | Out-Null

  $refreshResponse = Invoke-RestMethod -Method Post -Uri "$baseUrl/refresh" -Headers $authHeader
  if (-not $refreshResponse.token) { throw 'Refresh did not return token' }

  $newAuthHeader = @{ Authorization = "Bearer $($refreshResponse.token)" }
  Invoke-RestMethod -Method Post -Uri "$baseUrl/logout" -Headers $newAuthHeader | Out-Null

  $logoutCheckFailed = $false
  try {
    Invoke-RestMethod -Method Get -Uri "$baseUrl/profile" -Headers $newAuthHeader | Out-Null
    $logoutCheckFailed = $true
  } catch {
  }

  if ($logoutCheckFailed) {
    throw 'Profile request succeeded after logout'
  }

  Write-Host 'Step 1.2 auth flow passed.'
} finally {
  if ($serverProcess -and !$serverProcess.HasExited) {
    Stop-Process -Id $serverProcess.Id -Force
  }
  Stop-BackendPortProcess
  $global:LASTEXITCODE = 0
}
