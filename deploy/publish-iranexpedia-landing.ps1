# iranexpedia.ir landing — VPS git pull + sync
#   git push origin main
#   .\deploy\publish-iranexpedia-landing.ps1
param(
  [string]$SshHost = "root@iranexpedia.ir",
  [string]$GitRoot = "/var/www/iranexpedia-commerce/repo",
  [string]$AppSubdir = "AI-Powered-Commerce-Platform",
  [string]$Branch = "main",
  [string]$RemoteDir = "/var/www/iranexpedia-soon"
)

$ErrorActionPreference = "Stop"
$AppRoot = "$GitRoot/$AppSubdir"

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
  param([string]$RemoteCommand)
  $norm = ConvertTo-UnixLf $RemoteCommand
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($norm)
  $b64 = [Convert]::ToBase64String($bytes)
  ssh @($SshBaseArgs) $SshHost "echo $b64 | base64 -d | bash"
  if ($LASTEXITCODE -ne 0) { throw "Remote command failed (exit $LASTEXITCODE)" }
}

Write-Host "Landing: git pull on VPS → $RemoteDir ..."

$run = @"
set -eu
unset GIT_SSH_COMMAND
cd '$GitRoot' && git fetch origin '$Branch' && git pull --ff-only origin '$Branch'
chmod +x '$AppRoot/deploy/vps-deploy-iranexpedia-landing.sh' 2>/dev/null || true
GIT_ROOT='$GitRoot' APP_SUBDIR='$AppSubdir' BRANCH='$Branch' LANDING_DST='$RemoteDir' \
  bash '$AppRoot/deploy/vps-deploy-iranexpedia-landing.sh'
if [ -f '$AppRoot/deploy/vps-apply-nginx-iranexpedia.sh' ]; then
  APP_ROOT='$AppRoot' bash '$AppRoot/deploy/vps-apply-nginx-iranexpedia.sh'
fi
"@

Invoke-RemoteBash $run
Write-Host "Done: https://iranexpedia.ir"
Write-Host "Blog:   https://iranexpedia.ir/blog"