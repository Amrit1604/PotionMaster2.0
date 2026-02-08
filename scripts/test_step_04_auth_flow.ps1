$ErrorActionPreference = 'Stop'

$sourceRoot = Join-Path $PSScriptRoot '..\backend\src'
$binRoot = Join-Path $PSScriptRoot '..\backend\bin'

$javac = Get-Command javac -ErrorAction SilentlyContinue
$java = Get-Command java -ErrorAction SilentlyContinue
if (-not $javac -or -not $java) {
  Write-Error 'javac/java not found. Install a JDK to run backend tests.'
}

if (-not (Test-Path $binRoot)) {
  New-Item -ItemType Directory -Path $binRoot | Out-Null
}

$javaFiles = Get-ChildItem -Path $sourceRoot -Filter *.java -Recurse | ForEach-Object { $_.FullName }
& $javac.Source -d $binRoot $javaFiles
if ($LASTEXITCODE -ne 0) {
  Write-Error 'Java compilation failed.'
}

$serverProcess = Start-Process -FilePath $java.Source -ArgumentList @('-cp', $binRoot, 'main.PotionMasterServer') -PassThru -NoNewWindow
Start-Sleep -Seconds 2

try {
  $baseUrl = 'http://localhost:5050/api'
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
}
