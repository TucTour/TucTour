# Configura Git + worktree para desenvolvimento paralelo (Cursor / Antigravity)
# Execute no PowerShell, na pasta BoraViajar, após instalar Git for Windows.

$ErrorActionPreference = "Stop"
$raiz = Split-Path -Parent $PSScriptRoot
$gitCmd = Get-Command git -ErrorAction SilentlyContinue

if (-not $gitCmd) {
  $candidatos = @(
    "C:\Program Files\Git\cmd\git.exe",
    "C:\Program Files\Git\bin\git.exe"
  )
  foreach ($c in $candidatos) {
    if (Test-Path $c) { $gitCmd = Get-Command $c; break }
  }
}

if (-not $gitCmd) {
  Write-Host "Git nao encontrado. Instale com: winget install Git.Git -e" -ForegroundColor Yellow
  exit 1
}

$git = $gitCmd.Source
Set-Location $raiz

$ehRepo = Test-Path (Join-Path $raiz ".git")
if (-not $ehRepo) {
  & $git init -b main
  Write-Host "Repositorio Git criado (branch main)." -ForegroundColor Green
}

$status = & $git status --porcelain
if ($status) {
  & $git add -A
  & $git commit -m "checkpoint: base das 17 cidades pronta para desenvolvimento paralelo"
  Write-Host "Commit checkpoint criado." -ForegroundColor Green
} else {
  Write-Host "Nada novo para commit (checkpoint opcional ja feito)." -ForegroundColor Cyan
}

$worktreePai = Split-Path -Parent $raiz
$worktreeDir = Join-Path $worktreePai "bora-viajar-antigravity"
$branch = "feat/antigravity"

$list = & $git worktree list
if ($list -match "bora-viajar-antigravity") {
  Write-Host "Worktree ja existe: $worktreeDir" -ForegroundColor Cyan
} elseif (Test-Path $worktreeDir) {
  Write-Host "Pasta existe mas worktree nao registrado. Ajuste manualmente ou remova a pasta vazia." -ForegroundColor Yellow
} else {
  $branchExists = & $git branch --list $branch
  if ($branchExists) {
    & $git worktree add $worktreeDir $branch
  } else {
    & $git worktree add -b $branch $worktreeDir main
  }
  Write-Host "Worktree Antigravity criado: $worktreeDir (branch $branch)" -ForegroundColor Green
}

Write-Host ""
Write-Host "Proximo passo Antigravity:" -ForegroundColor White
Write-Host "  1. Abra a pasta: $worktreeDir"
Write-Host "  2. npm install"
Write-Host "  3. npm run dev:antigravity   (porta 3001)"
Write-Host "Proximo passo Cursor:" -ForegroundColor White
Write-Host "  npm run dev   (porta 3000)"