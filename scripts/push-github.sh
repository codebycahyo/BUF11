#!/usr/bin/env bash
# Push BUF11 ke GitHub (butuh gh login + scope repo)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v gh >/dev/null 2>&1; then
  echo "Install dulu: brew install gh"
  exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
  echo "Belum login. Jalankan: gh auth login"
  echo "  Pilih: GitHub.com, HTTPS, Login with a web browser, Yes untuk Git"
  exit 1
fi

# Pastikan token punya hak push
gh auth refresh -s repo -h github.com 2>/dev/null || true
gh auth setup-git

# Buang kredensial HTTPS lama di Keychain (sering bikin 403)
if command -v git-credential-osxkeychain >/dev/null 2>&1; then
  printf "protocol=https\nhost=github.com\n" | git credential-osxkeychain erase || true
fi

echo "Push commit ke origin/main..."
git push origin main
echo "Selesai. Cek: https://github.com/codebycahyo/BUF11"
