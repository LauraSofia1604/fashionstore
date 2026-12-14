<#
  Despliega FashionStore en Kubernetes usando las credenciales del .env local.
  Uso:
    .\k8s\deploy.ps1                       # aplica manifiestos + Secret desde .env
    .\k8s\deploy.ps1 -Build -Cluster minikube  # además construye y carga las imágenes
#>
param(
    [switch]$Build,
    [ValidateSet('none', 'minikube', 'kind')]
    [string]$Cluster = 'none'
)

$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $root '.env'

if (-not (Test-Path $envFile)) {
    throw "No se encontró $envFile. Copia .env.example a .env primero."
}

$values = @{}
Get-Content $envFile | ForEach-Object {
    $line = $_.Trim()
    if ($line -and -not $line.StartsWith('#') -and $line -like '*=*') {
        $index = $line.IndexOf('=')
        $key = $line.Substring(0, $index).Trim()
        $value = $line.Substring($index + 1).Trim()
        $values[$key] = $value
    }
}

if ($Build) {
    Write-Host '==> Construyendo imágenes...' -ForegroundColor Cyan
    docker build -t fashionstore-backend:latest (Join-Path $root 'backend/backend2')
    docker build -t fashionstore-frontend:latest (Join-Path $root 'frontend/frontend2')

    switch ($Cluster) {
        'minikube' {
            minikube image load fashionstore-backend:latest
            minikube image load fashionstore-frontend:latest
        }
        'kind' {
            kind load docker-image fashionstore-backend:latest
            kind load docker-image fashionstore-frontend:latest
        }
    }
}

Write-Host '==> Preparando namespace y Secret...' -ForegroundColor Cyan
& kubectl create namespace fashionstore --dry-run=client -o yaml | & kubectl apply -f -

$secretArgs = @(
    'create', 'secret', 'generic', 'fashionstore-secret',
    '--namespace', 'fashionstore',
    "--from-literal=MONGO_URI=$($values['MONGO_URI'])",
    "--from-literal=MONGO_INITDB_ROOT_USERNAME=$($values['MONGO_INITDB_ROOT_USERNAME'])",
    "--from-literal=MONGO_INITDB_ROOT_PASSWORD=$($values['MONGO_INITDB_ROOT_PASSWORD'])",
    "--from-literal=JWT_SECRET=$($values['JWT_SECRET'])",
    "--from-literal=ADMIN_PASSWORD=$($values['ADMIN_PASSWORD'])",
    '--dry-run=client', '-o', 'yaml'
)

& kubectl @secretArgs | & kubectl apply -f -

Write-Host '==> Aplicando manifiestos de Kubernetes...' -ForegroundColor Cyan
& kubectl apply -k $PSScriptRoot

Write-Host '==> Estado del despliegue:' -ForegroundColor Cyan
& kubectl -n fashionstore get all,cm,secret
