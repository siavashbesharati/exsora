# Push deploy/nginx-exsora.ir.conf to VPS and reload nginx (SSH base64 — no scp)
# Usage: .\deploy\apply-nginx-exsora.ps1

param(
  [string]$SshHost = "root@iranexpedia.ir",
  [string]$RemotePath = "/etc/nginx/sites-available/exsora.ir.ssl.conf"
)

$ErrorActionPreference = "Stop"
$local = Join-Path $PSScriptRoot "nginx-exsora.ir.conf"
if (-not (Test-Path $local)) { throw "Missing $local" }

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

$AppSubdir = "AI-Powered-Commerce-Platform"
$GitRoot = "/var/www/iranexpedia-commerce/repo"
$RepoConf = "$GitRoot/$AppSubdir/deploy/nginx-exsora.ir.conf"
Write-Host "Applying nginx from VPS git copy (preferred) ..."
$remote = (ConvertTo-UnixLf @"
set -e
SRC='$RepoConf'
DST='$RemotePath'
if [ -f "`$SRC" ]; then
  tmp="`${DST}.tmp.`$$"
  sed 's/\r$//' "`$SRC" >"`$tmp"
  mv -f "`$tmp" "`$DST"
else
  echo 'Missing '`$SRC' — run git pull on VPS first' >&2
  exit 1
fi
nginx -t && systemctl reload nginx && echo 'OK: nginx reloaded'
"@)
ssh @($SshBaseArgs) $SshHost $remote
if ($LASTEXITCODE -ne 0) { throw "Remote nginx apply failed (exit $LASTEXITCODE)" }
Write-Host "Test: https://exsora.ir/sitemap.xml  https://exsora.ir/robots.txt  https://exsora.ir/blog"