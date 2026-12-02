# Alias — use sync-vps.ps1 (same tarball deploy)
param(
  [string]$SshHost = "root@iranexpedia.ir",
  [string]$RemoteDir = "/var/www/iranexpedia-commerce/site",
  [int]$AppPort = 3015
)
& (Join-Path $PSScriptRoot "sync-vps.ps1") -SshHost $SshHost -RemoteDir $RemoteDir -AppPort $AppPort