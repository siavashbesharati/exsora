# Apply deploy/nginx-iranexpedia.ir.conf on VPS
param(
  [string]$SshHost = "root@iranexpedia.ir",
  [string]$RemotePath = "/etc/nginx/sites-available/iranexpedia-landing.conf"
)

$ErrorActionPreference = "Stop"
$GitRoot = "/var/www/iranexpedia-commerce/repo"
$AppSubdir = "AI-Powered-Commerce-Platform"
$RepoConf = "$GitRoot/$AppSubdir/deploy/nginx-iranexpedia.ir.conf"

$SshBaseArgs = @("-o", "BatchMode=yes", "-o", "ConnectTimeout=25")

Write-Host "Applying iranexpedia.ir nginx from VPS git ..."
$remote = @"
set -e
SRC='$RepoConf'
DST='$RemotePath'
if [ ! -f "`$SRC" ]; then echo "Missing `$SRC — git pull first" >&2; exit 1; fi
tmp="`${DST}.tmp.`$$"
sed 's/\r$//' "`$SRC" >"`$tmp"
mv -f "`$tmp" "`$DST"
nginx -t && systemctl reload nginx && echo OK
"@
ssh @($SshBaseArgs) $SshHost $remote
Write-Host "Test: https://iranexpedia.ir https://iranexpedia.ir/blog https://iranexpedia.ir/sitemap.xml"