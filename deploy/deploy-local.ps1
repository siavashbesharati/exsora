# Exsora Full Deploy — Local Build + Tarball to VPS
# Builds BOTH commerce app (app.exsora.ir) and marketing landing (exsora.ir) locally,
# uploads tarballs to VPS, installs, and restarts.
#
# Usage:
#   .\deploy\deploy-local.ps1                    # routine deploy (keeps server .env)
#   .\deploy\deploy-local.ps1 -UploadEnv         # sync keys from local .env (not DATABASE_URL)
#   .\deploy\deploy-local.ps1 -Bootstrap         # FIRST INSTALL ONLY (creates DB, new passwords)
#
# Prerequisites:
#   - Local .env with production keys (BOXAPI_*, SMS_IR_*, ZIBAL_MERCHANT, etc.)
#   - SSH access to VPS as root@iranexpedia.ir
#   - Node.js + npm + tar + scp + ssh available locally

param(
  [string]$SshHost = "root@iranexpedia.ir",
  [string]$AppUrl = "https://app.exsora.ir",
  [string]$RemoteAppDir = "/var/www/iranexpedia-commerce/site",
  [string]$RemoteLandingDir = "/var/www/exsora-soon",
  [string]$LandingGitRoot = "/var/www/exsora-landing-source",
  [string]$LandingRepoUrl = "https://github.com/siavashbesharati/exsora.git",
  [int]$AppPort = 3015,
  [switch]$Bootstrap,
  [switch]$UploadEnv
)

$ErrorActionPreference = "Stop"

$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$localEnv = Join-Path $root ".env"
if (-not (Test-Path $localEnv)) { throw "Missing .env in $root" }

function ConvertTo-UnixLf {
  param([string]$Text)
  return ($Text -replace "`r`n", "`n" -replace "`r", "")
}

function Invoke-RemoteBash {
  param([string]$RemoteCommand, [switch]$Stream)
  $norm = ConvertTo-UnixLf $RemoteCommand
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($norm)
  $b64 = [Convert]::ToBase64String($bytes)
  $sshArgs = @(
    "-o", "BatchMode=yes",
    "-o", "ConnectTimeout=20",
    "-o", "ServerAliveInterval=30",
    "-o", "ServerAliveCountMax=120"
  )
  if ($Stream) { $sshArgs += "-tt" }
  ssh @sshArgs $SshHost "echo $b64 | base64 -d | bash"
  if ($LASTEXITCODE -ne 0) { throw "Remote command failed (exit $LASTEXITCODE)" }
}

function Send-File {
  param([string]$LocalPath, [string]$RemotePath, [string]$Label)
  if (-not (Test-Path $LocalPath)) { throw "Missing local file: $LocalPath" }
  Write-Host "  → Uploading $Label ..."
  scp -o BatchMode=yes $LocalPath "${SshHost}:${RemotePath}"
}

# ──────────────────────────────────────────────
# 1. BUILD COMMERCE APP LOCALLY
# ──────────────────────────────────────────────
Write-Host "=== Building commerce app locally ==="
Push-Location $root
try {
  Write-Host "  npm ci..."
  npm ci --include=dev
  Write-Host "  npm run build..."
  $env:NODE_ENV = "production"
  npm run build
} finally {
  Pop-Location
}

# ──────────────────────────────────────────────
# 2. BUILD MARKETING LANDING LOCALLY
# ──────────────────────────────────────────────
Write-Host "=== Building marketing landing locally ==="
$landingSrc = Join-Path $root "deploy/exsora-soon"
$landingBuild = Join-Path $env:TEMP "exsora-landing-build"
if (Test-Path $landingBuild) { Remove-Item $landingBuild -Recurse -Force }
New-Item -ItemType Directory -Path $landingBuild | Out-Null

# Copy landing source + assets
Copy-Item (Join-Path $landingSrc "*") $landingBuild -Recurse -Force -Exclude "README.md", "index.html"
# Generate index.html with asset version (same logic as vps-deploy-landing.sh)
$manifest = Join-Path $landingSrc "assets/favicon/site.webmanifest"
if (Test-Path $manifest) {
  $assetVersion = (Get-ChildItem (Join-Path $landingSrc "assets") -Recurse -File |
    Sort-Object FullName |
    ForEach-Object { Get-FileHash -Algorithm SHA256 $_ } |
    Get-FileHash -Algorithm SHA256).Hash.Substring(0,16)
  $html = Get-Content (Join-Path $root "landing.html") -Raw
  $html = $html -replace "__ASSET_VERSION__", $assetVersion
  Set-Content (Join-Path $landingBuild "index.html") $html
  $manifestContent = Get-Content $manifest -Raw
  $manifestContent = $manifestContent -replace "__ASSET_VERSION__", $assetVersion
  Set-Content (Join-Path $landingBuild "assets/favicon/site.webmanifest") $manifestContent
  Write-Host "  Landing built with asset version $assetVersion"
} else {
  throw "Missing $manifest"
}

# ──────────────────────────────────────────────
# 3. CREATE TARBALLS
# ──────────────────────────────────────────────
Write-Host "=== Creating tarballs ==="
$appTgz = Join-Path $env:TEMP "iranexpedia-commerce-src.tgz"
$landingTgz = Join-Path $env:TEMP "exsora-landing-src.tgz"
foreach ($t in $appTgz, $landingTgz) { if (Test-Path $t) { Remove-Item $t } }

# App tarball (exclude node_modules, .next, .git, .env)
Push-Location $root
try {
  tar -czf $appTgz --exclude=node_modules --exclude=.next --exclude=.git --exclude=.env .
} finally { Pop-Location }

# Landing tarball
Push-Location $landingBuild
try {
  tar -czf $landingTgz .
} finally { Pop-Location }

# ──────────────────────────────────────────────
# 4. PREPARE SERVER .env (if Bootstrap or UploadEnv)
# ──────────────────────────────────────────────
function Build-ProductionEnv {
  param([string]$DatabaseUrl, [string]$AuthSecret, [string]$DestPath)
  $out = [System.Collections.Generic.List[string]]::new()
  foreach ($line in Get-Content $localEnv) {
    if ($line -match '^\s*#') { $out.Add($line); continue }
    if ($line -match '^APP_URL=') { $out.Add("APP_URL=$AppUrl"); continue }
    if ($line -match '^DATABASE_URL=') { $out.Add("DATABASE_URL=$DatabaseUrl"); continue }
    if ($line -match '^DEBUG_HTTP=') { $out.Add("DEBUG_HTTP=false"); continue }
    if ($line -match '^AUTH_SECRET=') { $out.Add("AUTH_SECRET=$AuthSecret"); continue }
    if ($line -match '^SMS_IR_DEV_FALLBACK=') { $out.Add("SMS_IR_DEV_FALLBACK=false"); continue }
    $out.Add($line)
  }
  if (-not ($out -match '^NODE_ENV=')) { $out.Add("NODE_ENV=production") }
  if (-not ($out -match '^MARKETING_SITE_URL=')) { $out.Add("MARKETING_SITE_URL=https://exsora.ir") }
  [System.IO.File]::WriteAllText($DestPath, ($out -join "`n") + "`n")
}

if ($Bootstrap) {
  Write-Host "=== Bootstrap: creating DB + new credentials ==="
  $dbPass = node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
  $authSecret = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  $databaseUrl = "postgresql://iranexpedia_commerce:${dbPass}@127.0.0.1:5432/iranexpedia_commerce"
  $envFile = Join-Path $env:TEMP "iranexpedia-commerce.env"
  Build-ProductionEnv -DatabaseUrl $databaseUrl -AuthSecret $authSecret -DestPath $envFile

  $remoteSetup = @'
set -e
mkdir -p "__REMOTEAPPDIR__"
sudo -u postgres psql -tc "SELECT 1 FROM pg_roles WHERE rolname = '\''iranexpedia_commerce'\''" | grep -q 1 || \
  sudo -u postgres psql -c "CREATE ROLE iranexpedia_commerce LOGIN PASSWORD '\''__DBPASS__'\'';"
sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname = '\''iranexpedia_commerce'\''" | grep -q 1 || \
  sudo -u postgres psql -c "CREATE DATABASE iranexpedia_commerce OWNER iranexpedia_commerce;"
sudo -u postgres psql -c "ALTER ROLE iranexpedia_commerce WITH PASSWORD '\''__DBPASS__'\'';"
'@
  $remoteSetup = $remoteSetup -replace '__REMOTEAPPDIR__', $RemoteAppDir -replace '__DBPASS__', $dbPass
  Invoke-RemoteBash $remoteSetup
  Send-File $envFile "$RemoteAppDir/.env" "production .env"
}
elseif ($UploadEnv) {
  Write-Host "=== Syncing .env from local (keeps server DATABASE_URL + AUTH_SECRET) ==="
  $keepDb = (ssh -o BatchMode=yes $SshHost "grep -a '^DATABASE_URL=' '$RemoteAppDir/.env' 2>/dev/null | head -1 | sed 's/^\xEF\xBB\xBF//'") -replace "`r", ""
  $keepAuth = (ssh -o BatchMode=yes $SshHost "grep -a '^AUTH_SECRET=' '$RemoteAppDir/.env' 2>/dev/null | head -1 | sed 's/^\xEF\xBB\xBF//'") -replace "`r", ""
  if (-not $keepDb) { throw "No DATABASE_URL on server - run with -Bootstrap once first." }
  $dbVal = ($keepDb -split '=', 2)[1].Trim()
  $authVal = if ($keepAuth) { ($keepAuth -split '=', 2)[1].Trim() } else {
    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  }
  $envFile = Join-Path $env:TEMP "iranexpedia-commerce.env"
  Build-ProductionEnv -DatabaseUrl $dbVal -AuthSecret $authVal -DestPath $envFile
  Send-File $envFile "$RemoteAppDir/.env" "updated .env"
} else {
  Write-Host "=== Keeping server .env unchanged ==="
}

# ──────────────────────────────────────────────
# 5. UPLOAD TARBALLS
# ──────────────────────────────────────────────
Write-Host "=== Uploading tarballs to VPS ==="
Send-File $appTgz "/tmp/iranexpedia-commerce-src.tgz" "app source"
Send-File $landingTgz "/tmp/exsora-landing-src.tgz" "landing source"

# ──────────────────────────────────────────────
# 6. DEPLOY ON VPS (commerce app)
# ──────────────────────────────────────────────
Write-Host "=== Deploying commerce app on VPS ==="
$remoteApp = @'
set -e
cd "__REMOTEAPPDIR__"
tar -xf /tmp/iranexpedia-commerce-src.tgz
sed -i "s/\r$//" deploy/remote-install.sh deploy/vps-bootstrap-remote.sh deploy/vps-apply-nginx.sh 2>/dev/null || true
chmod +x deploy/remote-install.sh
APP_ROOT="__REMOTEAPPDIR__" APP_PORT=__APPPORT__ bash deploy/remote-install.sh
# Apply nginx configs (both app.exsora.ir and exsora.ir)
if [ -f deploy/vps-apply-nginx.sh ]; then
  APP_ROOT="__REMOTEAPPDIR__" APP_PORT=__APPPORT__ bash deploy/vps-apply-nginx.sh
fi
'@
$remoteApp = $remoteApp -replace '__REMOTEAPPDIR__', $RemoteAppDir -replace '__APPPORT__', $AppPort
Invoke-RemoteBash $remoteApp -Stream

# ──────────────────────────────────────────────
# 7. DEPLOY ON VPS (marketing landing)
# ──────────────────────────────────────────────
Write-Host "=== Deploying marketing landing on VPS ==="
$remoteLanding = @'
set -e
# Ensure landing git checkout exists (for nginx config + scripts)
if [ ! -e "__LANDINGGITROOT__" ]; then
  mkdir -p "$(dirname "__LANDINGGITROOT__")"
  git clone --branch main --single-branch "__LANDINGREPOURL__" "__LANDINGGITROOT__"
elif [ ! -d "__LANDINGGITROOT__/.git" ]; then
  echo "Refusing to use __LANDINGGITROOT__: not a git checkout" >&2
  exit 1
fi
cd "__LANDINGGITROOT__"
git fetch origin main
git checkout main 2>/dev/null || git checkout -B main "origin/main"
git pull --ff-only origin main

# Extract landing build
mkdir -p "__REMOTELANDINGDIR__"
tar -xf /tmp/exsora-landing-src.tgz -C "__REMOTELANDINGDIR__"

# Fetch sitemap.xml and robots.txt from running Next.js app
APP_PORT=__APPPORT__
NEXT_LOCAL="http://127.0.0.1:__APPPORT__"
for path in sitemap.xml robots.txt; do
  if curl -sfS "${NEXT_LOCAL}/${path}" -o "${REMOTELANDINGDIR}/${path}.tmp"; then
    mv -f "${REMOTELANDINGDIR}/${path}.tmp" "${REMOTELANDINGDIR}/${path}"
    echo "[landing] wrote ${path} from Next"
  else
    rm -f "${REMOTELANDINGDIR}/${path}.tmp"
    echo "[landing] warn: could not fetch /${path}"
  fi
done
echo "[landing] https://exsora.ir published"
'@
$remoteLanding = $remoteLanding -replace '__LANDINGGITROOT__', $LandingGitRoot `
                                 -replace '__LANDINGREPOURL__', $LandingRepoUrl `
                                 -replace '__REMOTELANDINGDIR__', $RemoteLandingDir `
                                 -replace '__APPPORT__', $AppPort
Invoke-RemoteBash $remoteLanding

Write-Host ""
Write-Host "✅ Deploy complete!"
Write-Host "   App:      $AppUrl"
Write-Host "   Landing:  https://exsora.ir"
Write-Host "   Admin:    $AppUrl/admin"
Write-Host "   BoxAPI:   $AppUrl/api/webhooks/boxapi"
Write-Host "   Zibal:    $AppUrl/api/zibal/callback"