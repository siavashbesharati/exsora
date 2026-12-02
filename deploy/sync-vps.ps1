# Deploy local code to VPS (tarball). Keeps server .env by default.
# Usage (repo root):
#   .\deploy\sync-vps.ps1
#   .\deploy\sync-vps.ps1 -UploadEnv          # sync keys from local .env (not DATABASE_URL)
#   .\deploy\sync-vps.ps1 -Bootstrap        # first install only (new DB password — avoid on updates)
param(
  [string]$SshHost = "root@iranexpedia.ir",
  [string]$AppUrl = "https://app.exsora.ir",
  [string]$RemoteDir = "/var/www/iranexpedia-commerce/site",
  [int]$AppPort = 3015,
  [switch]$Bootstrap,
  [switch]$UploadEnv
)

$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$localEnv = Join-Path $root ".env"
if (-not (Test-Path $localEnv)) { throw "Missing .env in $root" }

function Deploy-Tarball {
  $tgz = Join-Path $env:TEMP "iranexpedia-commerce-src.tgz"
  if (Test-Path $tgz) { Remove-Item $tgz }

  Write-Host "Packing source from $root ..."
  Push-Location $root
  try {
    tar -czf $tgz --exclude=node_modules --exclude=.next --exclude=.git --exclude=.env .
  } finally {
    Pop-Location
  }

  Write-Host "Uploading tarball..."
  scp -o BatchMode=yes $tgz "${SshHost}:/tmp/iranexpedia-commerce-src.tgz"

  $remote = @"
set -e
cd '$RemoteDir'
tar -xf /tmp/iranexpedia-commerce-src.tgz
sed -i 's/\r`$//' deploy/remote-install.sh deploy/vps-bootstrap-remote.sh 2>/dev/null || true
chmod +x deploy/remote-install.sh
APP_ROOT='$RemoteDir' APP_PORT=$AppPort bash deploy/remote-install.sh
"@

  Write-Host "Building on VPS..."
  ssh -o BatchMode=yes $SshHost $remote
}

function Upload-ProductionEnv {
  param(
    [string]$DatabaseUrl,
    [string]$AuthSecret,
    [string]$DestPath
  )

  $out = [System.Collections.Generic.List[string]]::new()
  foreach ($line in Get-Content $localEnv) {
    if ($line -match '^\s*#') { $out.Add($line); continue }
    if ($line -match '^APP_URL=') { $out.Add("APP_URL=$AppUrl"); continue }
    if ($line -match '^DATABASE_URL=') {
      $out.Add("DATABASE_URL=$DatabaseUrl")
      continue
    }
    if ($line -match '^DEBUG_HTTP=') { $out.Add("DEBUG_HTTP=false"); continue }
    if ($line -match '^AUTH_SECRET=') {
      $out.Add("AUTH_SECRET=$AuthSecret")
      continue
    }
    if ($line -match '^SMS_IR_DEV_FALLBACK=') {
      $out.Add("SMS_IR_DEV_FALLBACK=false")
      continue
    }
    $out.Add($line)
  }
  if (-not ($out -match '^NODE_ENV=')) { $out.Add("NODE_ENV=production") }
  [System.IO.File]::WriteAllText($DestPath, ($out -join "`n") + "`n")
}

if ($Bootstrap) {
  Write-Host "Bootstrap (new DB credentials + .env) ..."
  $dbPass = node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
  $authSecret = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  $databaseUrl = "postgresql://iranexpedia_commerce:${dbPass}@127.0.0.1:5432/iranexpedia_commerce"
  $upload = Join-Path $env:TEMP "iranexpedia-commerce.env"

  Upload-ProductionEnv -DatabaseUrl $databaseUrl -AuthSecret $authSecret -DestPath $upload

  $remoteSetup = @"
set -e
mkdir -p '$RemoteDir'
sudo -u postgres psql -tc "SELECT 1 FROM pg_roles WHERE rolname = 'iranexpedia_commerce'" | grep -q 1 || \
  sudo -u postgres psql -c "CREATE ROLE iranexpedia_commerce LOGIN PASSWORD '$dbPass';"
sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname = 'iranexpedia_commerce'" | grep -q 1 || \
  sudo -u postgres psql -c "CREATE DATABASE iranexpedia_commerce OWNER iranexpedia_commerce;"
sudo -u postgres psql -c "ALTER ROLE iranexpedia_commerce WITH PASSWORD '$dbPass';"
"@

  ssh -o BatchMode=yes $SshHost $remoteSetup
  scp -o BatchMode=yes $upload "${SshHost}:${RemoteDir}/.env"
} elseif ($UploadEnv) {
  Write-Host "Syncing .env from workstation (keeps server DATABASE_URL + AUTH_SECRET) ..."
  $keepDb = (ssh -o BatchMode=yes $SshHost "grep -a '^DATABASE_URL=' '$RemoteDir/.env' 2>/dev/null | head -1 | sed 's/^\xEF\xBB\xBF//'") -replace "`r", ""
  $keepAuth = (ssh -o BatchMode=yes $SshHost "grep -a '^AUTH_SECRET=' '$RemoteDir/.env' 2>/dev/null | head -1 | sed 's/^\xEF\xBB\xBF//'") -replace "`r", ""
  if (-not $keepDb) { throw "No DATABASE_URL on server — run with -Bootstrap once first." }
  $dbVal = ($keepDb -split '=', 2)[1].Trim()
  $authVal = if ($keepAuth) { ($keepAuth -split '=', 2)[1].Trim() } else {
    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  }
  $upload = Join-Path $env:TEMP "iranexpedia-commerce.env"
  Upload-ProductionEnv -DatabaseUrl $dbVal -AuthSecret $authVal -DestPath $upload
  scp -o BatchMode=yes $upload "${SshHost}:${RemoteDir}/.env"
  Write-Host "Optional: node scripts/sync-pg-password.mjs on VPS if db auth breaks."
} else {
  Write-Host "Keeping server .env unchanged (use -UploadEnv or -Bootstrap to change it)."
}

Deploy-Tarball

Write-Host ""
Write-Host "Done: $AppUrl"
Write-Host "BoxAPI webhook: $AppUrl/api/webhooks/boxapi"
Write-Host "Instagram OAuth: $AppUrl/api/instagram/oauth/callback"
Write-Host "Zibal callback:  $AppUrl/api/zibal/callback"
Write-Host "Admin:           $AppUrl/admin"
Write-Host "(See deploy/PRODUCTION-URLS.md for dashboard copy-paste.)"