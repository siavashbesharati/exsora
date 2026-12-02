# Git deploy: SSH → pull monorepo → build app in AI-Powered-Commerce-Platform
#
#   git push origin main
#   .\deploy\deploy.ps1
#   .\deploy\deploy.ps1 -LinkOnly
#
param(
  [string]$SshHost = "root@iranexpedia.ir",
  [string]$GitRoot = "/var/www/iranexpedia-commerce/repo",
  [string]$AppSubdir = "AI-Powered-Commerce-Platform",
  [string]$LegacySite = "/var/www/iranexpedia-commerce/site",
  [string]$Branch = "main",
  [string]$RepoUrl = "git@github-commerce:siavashbesharati/iranexpedia.ir.git",
  [int]$AppPort = 3015,
  [switch]$InitGit,
  [switch]$LinkOnly,
  [switch]$SyncDeployScripts
)

$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$AppRoot = "$GitRoot/$AppSubdir"
$linkScript = Join-Path $PSScriptRoot "vps-link-git.sh"
$deployScript = Join-Path $PSScriptRoot "vps-deploy-git.sh"
$remoteInstall = Join-Path $PSScriptRoot "remote-install.sh"

$prefix = git -C $root rev-parse --show-prefix 2>$null
if ($LASTEXITCODE -eq 0 -and $prefix) {
  $prefix = $prefix.Trim().TrimEnd("/")
  Write-Host "Monorepo path on GitHub: $prefix"
}

Push-Location $root
try {
  $unpushed = git rev-list --count "origin/$Branch..HEAD" 2>$null
  if ($LASTEXITCODE -eq 0 -and [int]$unpushed -gt 0) {
    Write-Warning "$unpushed commit(s) not pushed — run git push origin $Branch first."
  }
} finally {
  Pop-Location
}

function ConvertTo-UnixLf {
  param([string]$Text)
  return ($Text -replace "`r`n", "`n" -replace "`r", "")
}

$SshBaseArgs = @(
  "-o", "BatchMode=yes",
  "-o", "ConnectTimeout=20",
  "-o", "ServerAliveInterval=30",
  "-o", "ServerAliveCountMax=120"
)

function Invoke-RemoteBash {
  param(
    [string]$RemoteCommand,
    [switch]$Stream
  )
  $norm = ConvertTo-UnixLf $RemoteCommand
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($norm)
  $b64 = [Convert]::ToBase64String($bytes)
  $sshArgs = @($SshBaseArgs)
  if ($Stream) { $sshArgs += "-tt" }
  ssh @sshArgs $SshHost "echo $b64 | base64 -d | bash"
  if ($LASTEXITCODE -ne 0) { throw "Remote command failed (exit $LASTEXITCODE)" }
}

function Send-ShScript {
  param(
    [string]$LocalPath,
    [string]$RemotePath,
    [string]$Label
  )
  if (-not (Test-Path $LocalPath)) {
    throw "Missing local script: $LocalPath"
  }
  Write-Host "  → $Label (ssh upload, ~15s connect) ..."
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

function Invoke-LinkGit {
  Write-Host "Linking VPS → GitHub ($RepoUrl, branch $Branch) ..."
  Send-ShScript $linkScript "${LegacySite}/deploy/vps-link-git.sh" "vps-link-git.sh"
  $link = @"
GIT_ROOT='$GitRoot' APP_SUBDIR='$AppSubdir' LEGACY_SITE='$LegacySite' REPO_URL='$RepoUrl' BRANCH='$Branch' bash '$LegacySite/deploy/vps-link-git.sh'
"@
  Invoke-RemoteBash $link
}

function Ensure-GitRepo {
  $check = @'
set -eu
unset GIT_SSH_COMMAND
if [ ! -d '{0}/.git' ]; then
  echo 'No git at {0} — run: .\deploy\deploy.ps1 -InitGit'
  exit 1
fi
cd '{0}'
git fetch origin '{1}'
git checkout '{1}' 2>/dev/null || git checkout -B '{1}' 'origin/{1}'
git pull --ff-only origin '{1}'
'@ -f $GitRoot, $Branch
  Invoke-RemoteBash $check
}

if ($InitGit -or $LinkOnly) {
  Invoke-LinkGit
  if ($LinkOnly) {
    Write-Host "OK. App at $AppRoot (site → symlink)"
    exit 0
  }
}

Ensure-GitRepo
Write-Host "VPS git is on origin/$Branch (scripts come from repo after pull)."

if ($SyncDeployScripts) {
  Write-Host "Syncing deploy scripts from PC (optional; use if VPS lacks files) ..."
  Send-ShScript $deployScript "$AppRoot/deploy/vps-deploy-git.sh" "vps-deploy-git.sh"
  Send-ShScript $remoteInstall "$AppRoot/deploy/remote-install.sh" "remote-install.sh"
}

$run = @"
set -eu
unset GIT_SSH_COMMAND
echo '=== build + pm2 (npm ci / db:push / build — 3–8 min) ==='
GIT_ROOT='$GitRoot' APP_SUBDIR='$AppSubdir' APP_ROOT='$AppRoot' BRANCH='$Branch' APP_PORT=$AppPort bash '$AppRoot/deploy/vps-deploy-git.sh'
echo '=== deploy finished ==='
"@

Write-Host "Deploying $Branch → $AppRoot (SSH build — wait for npm output) ..."
Invoke-RemoteBash $run -Stream
Write-Host "Done: https://app.exsora.ir"