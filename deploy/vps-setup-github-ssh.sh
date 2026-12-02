#!/usr/bin/env bash
# One-time: GitHub SSH deploy key on VPS (read-only clone/pull).
# Uses Host alias github-commerce (avoids conflict with other repo keys on github.com).
set -eu

GITHUB_HOST="${GITHUB_HOST:-github-commerce}"
GITHUB_REPO="${GITHUB_REPO:-siavashbesharati/iranexpedia.ir.git}"
GIT_ROOT="${GIT_ROOT:-/var/www/iranexpedia-commerce/repo}"
KEY_PATH="${KEY_PATH:-$HOME/.ssh/id_ed25519_github_deploy}"

mkdir -p "$HOME/.ssh"
chmod 700 "$HOME/.ssh"

if [[ ! -f "$KEY_PATH" ]]; then
  echo "Creating deploy key: $KEY_PATH"
  ssh-keygen -t ed25519 -C "iranexpedia-commerce-vps" -f "$KEY_PATH" -N ""
else
  echo "Using existing key: $KEY_PATH"
fi

SSH_CONFIG="$HOME/.ssh/config"
touch "$SSH_CONFIG"
chmod 600 "$SSH_CONFIG"
if ! grep -q "Host $GITHUB_HOST" "$SSH_CONFIG" 2>/dev/null; then
  cat >>"$SSH_CONFIG" <<EOF

Host $GITHUB_HOST
  HostName ssh.github.com
  Port 443
  User git
  IdentityFile $KEY_PATH
  IdentitiesOnly yes
EOF
  echo "Updated $SSH_CONFIG"
fi

pub="$KEY_PATH.pub"
echo ""
echo "========== ADD THIS KEY TO GITHUB =========="
echo "Repo: https://github.com/$GITHUB_REPO/settings/keys"
echo "Title: iranexpedia-commerce-vps (read-only)"
echo "Allow write access: OFF"
echo ""
cat "$pub"
echo "==========================================="
echo ""
echo "After saving the Deploy Key on GitHub, press Enter to test SSH..."
read -r _

ssh -o StrictHostKeyChecking=accept-new -T "git@$GITHUB_HOST" || true

if [[ -d "$GIT_ROOT/.git" ]]; then
  cd "$GIT_ROOT"
  git remote set-url origin "git@$GITHUB_HOST:$GITHUB_REPO"
  echo "Remote: $(git remote get-url origin)"
  git pull origin main
else
  echo "No git at $GIT_ROOT — run deploy.ps1 -InitGit"
fi