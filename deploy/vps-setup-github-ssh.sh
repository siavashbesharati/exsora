#!/usr/bin/env bash
# VPS: Generate SSH deploy key and add to GitHub (run once on VPS as root)
# After running, copy the PUBLIC key to GitHub repo Settings → Deploy keys (with write access)
set -euo pipefail

KEY_PATH="/root/.ssh/id_ed25519_github_deploy"
HOST_ALIAS="github-commerce"

if [[ -f "$KEY_PATH" ]]; then
  echo "[github-ssh] Key already exists at $KEY_PATH"
else
  echo "[github-ssh] Generating ed25519 deploy key..."
  ssh-keygen -t ed25519 -f "$KEY_PATH" -N "" -C "exsora-vps-deploy-$(date +%Y%m%d)"
fi

# Configure SSH config for the host alias
mkdir -p /root/.ssh
cat >> /root/.ssh/config <<EOF

Host $HOST_ALIAS
  HostName github.com
  User git
  IdentityFile $KEY_PATH
  IdentitiesOnly yes
  StrictHostKeyChecking no
EOF
chmod 600 /root/.ssh/config

echo ""
echo "=== COPY THIS PUBLIC KEY TO GITHUB ==="
echo "Repo: https://github.com/siavashbesharati/iranexpedia.ir/settings/keys"
echo "Title: exsora-vps-deploy"
echo "Allow write access: YES"
echo ""
cat "$KEY_PATH.pub"
echo ""
echo "=== After adding to GitHub, test: ==="
echo "ssh -T $HOST_ALIAS"