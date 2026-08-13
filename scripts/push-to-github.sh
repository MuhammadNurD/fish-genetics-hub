#!/usr/bin/env bash
# Push Fish Genetics Hub to GitHub after authenticating with: gh auth login
set -euo pipefail

REPO_NAME="${1:-fish-genetics-hub}"
VISIBILITY="${2:-public}"

if ! gh auth status &>/dev/null; then
  echo "GitHub CLI is not authenticated."
  echo "Run: gh auth login"
  exit 1
fi

cd "$(dirname "$0")/.."

echo "Creating GitHub repository: ${REPO_NAME} (${VISIBILITY})..."
gh repo create "${REPO_NAME}" \
  --"${VISIBILITY}" \
  --source=. \
  --remote=origin \
  --description "Betta fish genetics predictor and spawn/clutch tracker — React" \
  --push=false

echo "Pushing branches..."
git push -u origin main
git push -u origin dev/merge
git push -u origin dev/feature

echo ""
echo "Done! Repository: $(gh repo view --json url -q .url)"
echo ""
echo "Branch workflow:"
echo "  dev/feature  → feature development"
echo "  dev/merge    → integration / staging"
echo "  main         → production releases"
