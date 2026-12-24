# Copia los recursos graficos y la tipografia del Creador de Firma LAPI
# a su lugar dentro del proyecto.
#
# Este repositorio no incluye la tipografia ITC Avant Garde ni los
# recursos graficos de Lapi. Si los tienes en una carpeta (por ejemplo,
# descomprimidos del ZIP de codigo fuente), este script los coloca en
# www\assets\ y build\ con los nombres que espera el programa.
#
# Uso:
#   powershell -ExecutionPolicy Bypass -File scripts\copiar-recursos.ps1 -Origen "C:\ruta\a\los\recursos"
#
# La carpeta de origen puede contener los archivos sueltos con estos
# nombres, o la estructura www\assets\... y build\icon.png del ZIP.
#
# (c) Gerardo Cruz Hernandez

param(
    [Parameter(Mandatory = $true)]
    [string]$Origen
)

$ErrorActionPreference = "Stop"
$raiz = Split-Path -Parent $PSScriptRoot

$assets = @(
    "logo.png",
    "icono-telefono.png",
    "icono-correo.png",
    "icono-web.png",
    "curva.png",
    "distintivos.png",
    "lapicito.gif",
    "avantgarde-book.otf",
    "avantgarde-demi.otf",
    "avantgarde-bold.otf"
)

$destinoAssets = Join-Path $raiz "www\assets"
$destinoBuild = Join-Path $raiz "build"
New-Item -ItemType Directory -Force -Path $destinoAssets | Out-Null
New-Item -ItemType Directory -Force -Path $destinoBuild | Out-Null

$faltantes = @()

foreach ($nombre in $assets) {
    $candidatos = @(
        (Join-Path $Origen $nombre),
        (Join-Path $Origen "www\assets\$nombre"),
        (Join-Path $Origen "assets\$nombre")
    )
    $encontrado = $candidatos | Where-Object { Test-Path $_ } | Select-Object -First 1
    if ($encontrado) {
        Copy-Item $encontrado (Join-Path $destinoAssets $nombre) -Force
        Write-Host "OK      www\assets\$nombre"
    } else {
        $faltantes += $nombre
        Write-Host "FALTA   $nombre"
    }
}

$candidatosIcono = @(
    (Join-Path $Origen "icon.png"),
    (Join-Path $Origen "build\icon.png")
)
$icono = $candidatosIcono | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($icono) {
    Copy-Item $icono (Join-Path $destinoBuild "icon.png") -Force
    Write-Host "OK      build\icon.png"
} else {
    $faltantes += "icon.png (build)"
    Write-Host "FALTA   icon.png (build)"
}

if ($faltantes.Count -gt 0) {
    Write-Host ""
    Write-Host "No se encontraron $($faltantes.Count) recurso(s) en $Origen"
    Write-Host "Sin ellos el programa abre, pero la firma sale sin imagenes ni tipografia."
    exit 1
}

Write-Host ""
Write-Host "Recursos copiados. Ya puedes correr: npm install, npm start, npm run build:win"
