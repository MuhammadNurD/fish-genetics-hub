# Branch Workflow

This project uses a three-branch workflow:

```
dev/feature  ──merge──▶  dev/merge  ──merge──▶  main
   (develop)              (integrate)            (release)
```

## Branches

| Branch | Purpose |
|--------|---------|
| `dev/feature` | Active feature development. Default working branch. |
| `dev/merge` | Integration branch — merge features here for testing before release. |
| `main` | Production-ready releases only. |

## Typical workflow

```bash
# Start new work from dev/feature
git checkout dev/feature
git pull origin dev/feature

# ... make changes, commit ...

# Integrate into dev/merge
git checkout dev/merge
git merge dev/feature
git push origin dev/merge

# Release to main when ready
git checkout main
git merge dev/merge
git push origin main

# Sync feature branch back
git checkout dev/feature
git merge main
```

## Connect to GitHub

1. Authenticate: `gh auth login`
2. Create remote & push: `./scripts/push-to-github.sh`

Or manually:

```bash
gh repo create fish-genetics-hub --public --source=. --remote=origin
git push -u origin main dev/merge dev/feature
```
