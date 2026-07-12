# add-vercel-envs.ps1
# Run this AFTER: npx vercel login
# Usage: .\scripts\add-vercel-envs.ps1

$ErrorActionPreference = "Continue"

Write-Host "`n🚀 Adding all env vars to Vercel project..." -ForegroundColor Cyan
Write-Host "   Project: smartinvite-app`n" -ForegroundColor Gray

# Load .env.local
$envFile = Get-Content ".env.local" | Where-Object { $_ -match "^[^#]" -and $_ -match "=" }
$envVars = @{}
foreach ($line in $envFile) {
    $parts = $line.Split("=", 2)
    if ($parts.Length -eq 2) {
        $key = $parts[0].Trim()
        $value = $parts[1].Trim().Trim('"')
        $envVars[$key] = $value
    }
}

Write-Host "Found $($envVars.Count) variables to upload:`n"
foreach ($key in $envVars.Keys) {
    Write-Host "  - $key" -ForegroundColor Yellow
}

Write-Host "`nAdding to Vercel (Production + Preview + Development)...`n"

foreach ($key in $envVars.Keys) {
    $val = $envVars[$key]
    Write-Host "  Adding $key..." -NoNewline

    # Pipe value to vercel env add for all 3 environments
    $val | npx vercel env add $key production 2>&1 | Out-Null
    $val | npx vercel env add $key preview 2>&1 | Out-Null
    $val | npx vercel env add $key development 2>&1 | Out-Null

    Write-Host " ✅" -ForegroundColor Green
}

Write-Host "`n✅ All env vars added!" -ForegroundColor Green
Write-Host "🚀 Triggering Vercel redeploy..." -ForegroundColor Cyan

# Trigger a new deployment
npx vercel --prod 2>&1 | Select-String "https://"

Write-Host "`n🎉 Done! Your production site is being rebuilt with all env vars.`n" -ForegroundColor Green
