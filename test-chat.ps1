param(
  [string]$BaseUrl = "http://127.0.0.1:8000"
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")

try {
  $health = Invoke-RestMethod -Uri "$BaseUrl/api/health" -TimeoutSec 5
} catch {
  Write-Host "Health check failed at $BaseUrl/api/health. Use the exact URL printed by python -u server.py. $($_.Exception.Message)" -ForegroundColor Red
  exit 1
}

if ($health.status -ne "ok") {
  Write-Host "The local app server did not report status=ok." -ForegroundColor Red
  exit 1
}

if (-not $health.ollamaAvailable) {
  Write-Host "Ollama is not running. Start the Ollama app, then run this test again." -ForegroundColor Red
  exit 1
}

if (-not $health.modelInstalled) {
  Write-Host "The local model is missing. Run: ollama pull $($health.model)" -ForegroundColor Red
  exit 1
}

Write-Output "Health check passed; local Ollama model '$($health.model)' is available."
Write-Output "Sending one short test message to the local model (no API billing)..."

$body = @{
  messages = @(
    @{
      role = "user"
      text = "Reply with OK only."
    }
  )
  context = @{}
} | ConvertTo-Json -Depth 4

try {
  $result = Invoke-RestMethod -Uri "$BaseUrl/api/chat" -Method Post -ContentType "application/json" -Body $body -TimeoutSec 150
} catch {
  $message = $_.ErrorDetails.Message
  if ($message) {
    try {
      $details = $message | ConvertFrom-Json
      if ($details.error) {
        Write-Host "Local chat test failed: $($details.error)" -ForegroundColor Red
        exit 1
      }
    } catch {
      Write-Host "Local chat test failed: $message" -ForegroundColor Red
      exit 1
    }
  }
  Write-Host "Local chat test failed. Check the Ollama and Python server windows. $($_.Exception.Message)" -ForegroundColor Red
  exit 1
}

if (-not $result.reply) {
  Write-Host "The local server responded, but no model reply was returned." -ForegroundColor Red
  exit 1
}

Write-Output "Local chat test passed."
Write-Output "Reply: $($result.reply)"
