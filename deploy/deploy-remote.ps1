# Exsora Full Deploy — Git Push + Remote Pull/Build
# Pushes to GitHub, then SSH to VPS: pulls latest, builds BOTH commerce app (app.exsora.ir)
# and marketing landing (exsora.ir), restarts app, applies nginx.
#
# Usage:
#   .\deploy\deploy-remote.ps1                    # routine deploy
#   .\deploy\deploy-remote.ps1 -InitGit           # first time: link VPS git to GitHub
#   .\deploy\deploy-remote.ps1 -SyncScripts       # also upload deploy scripts from PC
#
# Prerequisites:
#   - Local git repo clean, committed
#   - SSH access to VPS as root@iranexpedia.ir
#   - VPS has GitHub deploy key configured (run -InitGit first time)

param(
  [string]$SshHost = "root@iranexpedia.ir",
  [string]$GitRoot = "/var/www/iranexpedia-commerce/repo",
  [string]$AppSubdir = "AI-Powered-Commerce-Platform",
  [string]$Branch = "main",
  [string]$RepoUrl = "git@github-commerce:siavashbesharati/iranexpedia.ir.git",
  [string]$LandingGitRoot = "/var/www/exsora-landing-source",
  [string]$LandingRepoUrl = "https://github.com/siavashbesharati/exsora.git",
  [string]$RemoteAppDir = "/var/www/iranexpedia-commerce/site",
  [string]$RemoteLandingDir = "/var/www/exsora-soon",
  [int]$AppPort = 3015,
  [switch]$InitGit,
  [switch]$SyncScripts
)

$ErrorActionPreference = "Stop"

$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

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

function Send-ShScript {
  param([string]$LocalPath, [string]$RemotePath, [string]$Label)
  if (-not (Test-Path $LocalPath)) { throw "Missing local script: $LocalPath" }
  Write-Host "  → Uploading $Label ..."
  $lf = ConvertTo-UnixLf ([System.IO.File]::ReadAllText($LocalPath))
  $b64 = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($lf))
  $remoteDir = ($RemotePath -replace '/[^/]+$', '')
  $remote = @"
set -eu
mkdir -p '$remoteDir'
echo '$b64' | base64 -d > '$RemotePath'
"@
  Write-Host "    (waiting for SSH — often 15–30s, no output) ..."
  Invoke-RemoteBash $remote
  Write-Host "    OK $Label"
}

# ──────────────────────────────────────────────
# 1. VERIFY LOCAL GIT STATE
# ──────────────────────────────────────────────
Write-Host "=== Checking local git state ==="
Push-Location $root
try {
  $status = git status --porcelain
  if ($status) {
    Write-Warning "Working tree not clean:"
    $status | ForEach-Object { Write-Host "  $_" }
    throw "Commit or stash changes before deploy"
  }
  $unpushed = git rev-list --count "origin/$Branch..HEAD" 2>$null
  if ($LASTEXITCODE -eq 0 -and [int]$unpushed -gt 0) {
    Write-Host "  Pushing $unpushed commit(s) to origin/$Branch..."
    git push origin $Branch
  } else {
    Write-Host "  Already up to date with origin/$Branch"
  }
} finally {
  Pop-Location
}

# ──────────────────────────────────────────────
# 2. ONE-TIME GIT SETUP ON VPS
# ──────────────────────────────────────────────
if ($InitGit) {
  Write-Host "=== One-time VPS git setup ==="
  $linkScript = Join-Path $PSScriptRoot "vps-link-git.sh"
  Send-ShScript $linkScript "${GitRoot}/deploy/vps-link-git.sh" "vps-link-git.sh"
  $link = "GIT_ROOT='$GitRoot' APP_SUBDIR='$AppSubdir' REPO_URL='$RepoUrl' BRANCH='$Branch' bash '$GitRoot/deploy/vps-link-git.sh'"
  Invoke-RemoteBash $link
}

# ──────────────────────────────────────────────
# 3. OPTIONAL: SYNC DEPLOY SCRIPTS FROM PC
# ──────────────────────────────────────────────
if ($SyncScripts) {
  Write-Host "=== Syncing deploy scripts from PC ==="
  $scripts = @(
    @{ Local = "vps-deploy-git.sh";     Remote = "$GitRoot/$AppSubdir/deploy/vps-deploy-git.sh" }
    @{ Local = "remote-install.sh";     Remote = "$GitRoot/$AppSubdir/deploy/remote-install.sh" }
    @{ Local = "vps-apply-nginx.sh";    Remote = "$GitRoot/$AppSubdir/deploy/vps-apply-nginx.sh" }
    @{ Local = "vps-deploy-landing.sh"; Remote = "$GitRoot/$AppSubdir/deploy/vps-deploy-landing.sh" }
    @{ Local = "vps-bootstrap-remote.sh"; Remote = "$GitRoot/$AppSubdir/deploy/vps-bootstrap-remote.sh" }
  )
  foreach ($s in $scripts) {
    Send-ShScript (Join-Path $PSScriptRoot $s.Local) $s.Remote $s.Local
  }
}

# ──────────────────────────────────────────────
# 4. DEPLOY COMMERCE APP ON VPS (git pull + build)
# ──────────────────────────────────────────────
Write-Host "=== Deploying commerce app on VPS (git pull + build) ==="
$appRoot = "$GitRoot/$AppSubdir"
$remoteApp = @'
set -eu
unset GIT_SSH_COMMAND
echo "=== git pull ==="
cd "__GITROOT__"
git fetch origin "__BRANCH__"
git checkout "__BRANCH__" 2>/dev/null || git checkout -B "__BRANCH__" "origin/__BRANCH__"
git pull --ff-only origin "__BRANCH__"

echo "=== build + pm2 (npm ci / db:sync-password / db:push / build — 3–8 min) ==="
GIT_ROOT="__GITROOT__" APP_SUBDIR="__APPSUBDIR__" APP_ROOT="__APPROOT__" BRANCH="__BRANCH__" APP_PORT=__APPPORT__ bash "__APPROOT__/deploy/vps-deploy-git.sh"

echo "=== commerce app deployed ==="
'@
$remoteApp = $remoteApp -replace '__GITROOT__', $GitRoot `
                          -replace '__APPSUBDIR__', $AppSubdir `
                          -replace '__APPROOT__', $appRoot `
                          -replace '__BRANCH__', $Branch `
                          -replace '__APPPORT__', $AppPort
Invoke-RemoteBash $remoteApp -Stream

# ──────────────────────────────────────────────
# 5. DEPLOY MARKETING LANDING ON VPS
# ──────────────────────────────────────────────
Write-Host "=== Deploying marketing landing on VPS ==="
$remoteLanding = @'
set -eu
unset GIT_SSH_COMMAND

# Update landing git checkout (separate repo: exsora)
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

# Run landing deploy script (uses built landing.html from main repo)
if [ -f "__GITROOT__/__APPSUBDIR__/deploy/vps-deploy-landing.sh" ]; then
  SKIP_GIT_PULL=1 GIT_ROOT="__LANDINGGITROOT__" APP_SUBDIR="." BRANCH="main" LANDING_DST="__REMOTELANDINGDIR__" \
    bash "__GITROOT__/__APPSUBDIR__/deploy/vps-deploy-landing.sh"
else
  echo "Missing vps-deploy-landing.sh" >&2
  exit 1
fi

# Apply nginx configs (both app.exsora.ir and exsora.ir)
if [ -f "__GITROOT__/__APPSUBDIR__/deploy/vps-apply-nginx.sh" ]; then
  APP_ROOT="__APPROOT__" APP_PORT=__APPPORT__ bash "__GITROOT__/__APPSUBDIR__/deploy/vps-apply-nginx.sh"
fi

echo "=== marketing landing deployed ==="
'@
$remoteLanding = $remoteLanding -replace '__GITROOT__', $GitRoot `
                                 -replace '__APPSUBDIR__', $AppSubdir `
                                 -replace '__APPROOT__', $appRoot `
                                 -replace '__LANDINGGITROOT__', $LandingGitRoot `
                                 -replace '__LANDINGREPOURL__', $LandingRepoUrl `
                                 -replace '__REMOTELANDINGDIR__', $RemoteLandingDir `
                                 -replace '__APPPORT__', $AppPort
Invoke-RemoteBash $remoteLanding

Write-Host ""
Write-Host "✅ Deploy complete!"
Write-Host "   App:      https://app.exsora.ir"
Write-Host "   Landing:  https://exsora.ir"
Write-Host "   Admin:    https://app.exsora.ir/admin"
Write-Host "   BoxAPI:   https://app.exsora.ir/api/webhooks/boxapi"
Write-Host "   Zibal:    https://app.exsora.ir/api/zibal/callback"