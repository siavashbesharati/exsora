# exsora.ir landing — update its dedicated VPS checkout and publish static files
#
#   git push origin main
#   .\deploy\publish-exsora-landing.ps1
#
param(
  [string]$SshHost = "root@iranexpedia.ir",
  [string]$GitRoot = "/var/www/exsora-landing-source",
  [string]$AppSubdir = ".",
  [string]$Branch = "main",
  [string]$RepositoryUrl = "https://github.com/siavashbesharati/exsora.git",
  [string]$RemoteDir = "/var/www/exsora-soon"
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

$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Push-Location $root
try {
  $unpushed = git rev-list --count "origin/$Branch..HEAD" 2>$null
  if ($LASTEXITCODE -eq 0 -and [int]$unpushed -gt 0) {
    Write-Warning "$unpushed commit(s) not pushed - run git push origin $Branch first."
  }
} finally {
  Pop-Location
}

Write-Host "Landing: git pull on VPS (${SshHost}) -> ${RemoteDir} ..."

$run = @"
set -eu
unset GIT_SSH_COMMAND
if [ ! -e '$GitRoot' ]; then
  mkdir -p "`$(dirname '$GitRoot')"
  git clone --branch '$Branch' --single-branch '$RepositoryUrl' '$GitRoot'
elif [ ! -d '$GitRoot/.git' ]; then
  echo 'Refusing to use ${GitRoot}: it exists but is not a git checkout' >&2
  exit 1
fi
if [ "`$(git -C '$GitRoot' remote get-url origin)" != '$RepositoryUrl' ]; then
  echo 'Refusing to update ${GitRoot}: origin does not match $RepositoryUrl' >&2
  exit 1
fi
cd '$GitRoot'
git fetch origin '$Branch'
git checkout '$Branch' 2>/dev/null || git checkout -B '$Branch' 'origin/$Branch'
git pull --ff-only origin '$Branch'
if [ ! -f '$AppRoot/deploy/vps-deploy-exsora-landing.sh' ]; then
  echo 'Missing vps-deploy-exsora-landing.sh after pulling origin/$Branch' >&2
  exit 1
fi
remote_script=`$(mktemp)
trap 'rm -f "`$remote_script"' EXIT
sed 's/\r$//' '$AppRoot/deploy/vps-deploy-exsora-landing.sh' > "`$remote_script"
SKIP_GIT_PULL=1 GIT_ROOT='$GitRoot' APP_SUBDIR='$AppSubdir' BRANCH='$Branch' LANDING_DST='$RemoteDir' \
  bash "`$remote_script"
if [ -f '$AppRoot/deploy/vps-apply-nginx-exsora.sh' ]; then
  sed 's/\r$//' '$AppRoot/deploy/vps-apply-nginx-exsora.sh' > "`$remote_script"
  APP_ROOT='$AppRoot' bash "`$remote_script"
else
  echo 'Tip: git pull has vps-apply-nginx-exsora.sh — or run .\\deploy\\apply-nginx-exsora.ps1 once'
fi
"@

Invoke-RemoteBash $run
Write-Host "Done: https://exsora.ir"
Write-Host "Start:  https://app.exsora.ir/start"