# Push Fish Genetics Hub to GitHub (Windows PowerShell)
# Usage: .\scripts\push-to-github.ps1
#        .\scripts\push-to-github.ps1 -RepoName "fish-genetics-hub" -Visibility private

param(
    [string]$RepoName = "fish-genetics-hub",
    [ValidateSet("public", "private")]
    [string]$Visibility = "public"
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $ProjectRoot

Write-Host "Project folder: $ProjectRoot" -ForegroundColor Cyan

# Verify gh is authenticated
try {
    gh auth status 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "not authenticated" }
} catch {
    Write-Host "GitHub CLI is not authenticated. Run: gh auth login" -ForegroundColor Red
    exit 1
}

# Verify git repo exists
if (-not (Test-Path ".git")) {
    Write-Host "No git repo found. Initializing..." -ForegroundColor Yellow
    git init -b dev/feature
    git add -A
    git commit -m "Initial commit: Fish Genetics Hub"
    git branch dev/merge
    git branch main
}

# Create GitHub repo (skip if remote already exists)
$remoteExists = git remote get-url origin 2>$null
if (-not $remoteExists) {
    Write-Host "Creating GitHub repository: $RepoName ($Visibility)..." -ForegroundColor Green
    gh repo create $RepoName --$Visibility --source=. --remote=origin `
        --description "Betta fish genetics predictor and spawn/clutch tracker — React"
} else {
    Write-Host "Remote 'origin' already set: $remoteExists" -ForegroundColor Yellow
}

Write-Host "Pushing branches..." -ForegroundColor Green
git push -u origin main
git push -u origin dev/merge
git push -u origin dev/feature

Write-Host ""
Write-Host "Done! Repository: https://github.com/MuhammadNurD/$RepoName" -ForegroundColor Green
Write-Host ""
Write-Host "Branch workflow:"
Write-Host "  dev/feature  -> feature development"
Write-Host "  dev/merge    -> integration / staging"
Write-Host "  main         -> production releases"
