param(
    [string]$JdkBin = 'C:/Program Files/Java/jdk-21/bin',
    [switch]$Install
)

$ErrorActionPreference = 'Stop'
$minecraft = Join-Path $PSScriptRoot '../../.minecraft' -Resolve
$instances = @(Get-ChildItem -LiteralPath (Join-Path $minecraft 'versions') -Directory |
    Where-Object { $_.Name -like '1.1.3*' })
if ($instances.Count -ne 1) {
    throw 'Expected one 1.1.3 client instance.'
}

$libraries = Join-Path $minecraft 'libraries'
$dependencies = @(
    'net/minecraftforge/forge/1.20.1-47.4.10/forge-1.20.1-47.4.10-universal.jar'
    'net/minecraft/client/1.20.1-20230612.114412/client-1.20.1-20230612.114412-srg.jar'
    'net/minecraftforge/javafmllanguage/1.20.1-47.4.10/javafmllanguage-1.20.1-47.4.10.jar'
    'org/spongepowered/mixin/0.8.5/mixin-0.8.5.jar'
    'com/mojang/datafixerupper/6.0.8/datafixerupper-6.0.8.jar'
)
$classpath = ($dependencies | ForEach-Object { Join-Path $libraries $_ -Resolve }) -join [IO.Path]::PathSeparator
$output = Join-Path ([IO.Path]::GetTempPath()) ('udsd-spore-throw-guard-' + [guid]::NewGuid())
$classes = (New-Item -ItemType Directory -Path (Join-Path $output 'classes')).FullName
$sources = Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot 'src') -Recurse -Filter '*.java'
& (Join-Path $JdkBin 'javac.exe') --release 17 -encoding UTF-8 -proc:none -cp $classpath -d $classes $sources.FullName
if ($LASTEXITCODE -ne 0) {
    throw 'Compilation failed.'
}

$name = '[1cewood的spore投掷修复]udsd_spore_throw_guard-1.0.0.jar'
$staged = Join-Path $output $name
& (Join-Path $JdkBin 'jar.exe') --create --file $staged --manifest (Join-Path $PSScriptRoot 'manifest.mf') `
    -C $classes . -C (Join-Path $PSScriptRoot 'resources') .
if ($LASTEXITCODE -ne 0) {
    throw 'JAR creation failed.'
}

if ($Install) {
    $destination = Join-Path (Join-Path $instances[0].FullName 'mods') $name
    Copy-Item -LiteralPath $staged -Destination $destination -Force
    $destination
} else {
    $staged
}
