# verify.ps1 - Verificacion GCS Comercial Francisco
# Uso: powershell -ExecutionPolicy Bypass -File verify.ps1

$repo = "CastilloJoshuaEE/comercial-francisco"
$fail = 0

function Check($name, $cond) {
  if ($cond) { Write-Host "OK   $name" -ForegroundColor Green }
  else { Write-Host "FAIL $name" -ForegroundColor Red; $script:fail = 1 }
}

Write-Host "=== 1. VERIFICACION LOCAL ===" -ForegroundColor Cyan

Check "package.json raiz" (Test-Path "package.json")
Check "package-lock.json" (Test-Path "package-lock.json")
Check "ci/Jenkinsfile" (Test-Path "ci\Jenkinsfile")
Check "docker-compose.yml" (Test-Path "docker-compose.yml")
Check ".env.example raiz" (Test-Path ".env.example")
Check "deploy/config/.env.example" (Test-Path "deploy\config\.env.example")
Check "deploy/config template yaml" (Test-Path "deploy\config\comercial-francisco.template.yaml")
Check "src/backend/package.json" (Test-Path "src\backend\package.json")
Check "src/frontend/package.json" (Test-Path "src\frontend\package.json")
Check "database/ddl schema" (Test-Path "database\ddl\comercial_francisco_schema_v1.0.1.sql")
Check "database/migrations V1" (Test-Path "database\migrations\V1__esquema_base.sql")
Check "qa/automated-tests/postman" (Test-Path "qa\automated-tests\postman\comercial_francisco.postman_collection.json")

$envTracked = git ls-files .env 2>$null
Check ".env NO trackeado en git" ([string]::IsNullOrWhiteSpace($envTracked))

$gitignore = Get-Content .gitignore -Raw -ErrorAction SilentlyContinue
Check ".gitignore con node_modules" ($gitignore -match "node_modules")
Check ".gitignore con .env" ($gitignore -match "\.env")
Check ".gitignore con coverage" ($gitignore -match "coverage")

Write-Host "`n=== 2. PRUEBAS Y LINT ===" -ForegroundColor Cyan
Write-Host "Ejecutando npm test..."
$testOut = npm test 2>&1 | Out-String
Check "npm test pasa" ($LASTEXITCODE -eq 0)

Write-Host "Ejecutando npm run lint..."
$lintOut = npm run lint 2>&1 | Out-String
Check "npm run lint pasa" ($LASTEXITCODE -eq 0)

New-Item -ItemType Directory -Force -Path "evidencias" | Out-Null
$testOut | Out-File "evidencias\test-output.txt" -Encoding UTF8
$lintOut | Out-File "evidencias\lint-output.txt" -Encoding UTF8

Write-Host "`n=== 3. VERIFICACION REMOTA (GitHub) ===" -ForegroundColor Cyan

$branches = gh api "repos/$repo/branches" --jq ".[].name" 2>$null
foreach ($b in @(
  "main",
  "develop",
  "feature/RFC-CFC-2026-001-validacion-cedula",
  "feature/RFC-CFC-2026-002-canales-notificacion",
  "feature/RFC-CFC-2026-003-filtro-exportacion-abonos"
)) {
  Check "branch $b" ($branches -contains $b)
}

$tags = gh api "repos/$repo/tags" --jq ".[].name" 2>$null
foreach ($t in @("v1.0.0","v1.0.1")) {
  Check "tag $t" ($tags -contains $t)
}
$pr1 = gh pr list -R $repo --state merged --head feature/RFC-CFC-2026-001-validacion-cedula --base develop --json number 2>$null
Check "PR RFC-001 -> develop MERGED" (-not [string]::IsNullOrWhiteSpace($pr1) -and $pr1.Trim() -ne "[]")

$pr2 = gh pr list -R $repo --state open --head feature/RFC-CFC-2026-002-canales-notificacion --base develop --json number 2>$null
Check "PR RFC-002 -> develop OPEN" (-not [string]::IsNullOrWhiteSpace($pr2) -and $pr2.Trim() -ne "[]")

$pr3 = gh pr list -R $repo --state merged --head release/v1.0.1 --base main --json number 2>$null
Check "PR release v1.0.1 -> main MERGED" (-not [string]::IsNullOrWhiteSpace($pr3) -and $pr3.Trim() -ne "[]")
$release = gh release view v1.0.1 -R $repo 2>$null
Check "GitHub Release v1.0.1" (-not [string]::IsNullOrWhiteSpace($release))

try {
  $rules = gh api "repos/$repo/rulesets" --jq ".[].name" 2>$null
  Check "Rulesets configurados" (-not [string]::IsNullOrWhiteSpace($rules))
  Write-Host "  Rulesets: $rules" -ForegroundColor Yellow
} catch {
  Write-Host "NO VERIFICADO: token sin permisos para rulesets. Revisa Settings > Rules." -ForegroundColor Yellow
}

Write-Host "`n=== RESULTADO FINAL ===" -ForegroundColor Cyan
if ($fail -eq 0) {
  Write-Host "TODO OK" -ForegroundColor Green
} else {
  Write-Host "HAY FALLOS - revisa los FAIL arriba" -ForegroundColor Red
}
exit $fail