param(
    [string]$JdkBin = 'C:/Program Files/Java/jdk-21/bin',
    [switch]$Install
)

$ErrorActionPreference = 'Stop'
$minecraft = Join-Path $PSScriptRoot '../../.minecraft' -Resolve
$instance = Join-Path $minecraft 'versions/1.1.3野外结构改良与建筑更新'
$mod = Get-ChildItem -LiteralPath (Join-Path $instance 'mods') -Filter '*UDSD_Pollution_Visual_Filter_Compat*.jar'
if (@($mod).Count -ne 1) {
    throw 'Expected one pollution visual filter mod JAR.'
}
$backup = Join-Path $PSScriptRoot ($mod.BaseName + '.bak_before_visual_effect_fix.jar')
$baseJar = if (Test-Path -LiteralPath $backup) { $backup } else { $mod.FullName }

$libraries = Join-Path $minecraft 'libraries'
$classpath = @(
    $baseJar
    (Join-Path $libraries 'net/minecraftforge/forge/1.20.1-47.4.10/forge-1.20.1-47.4.10-client.jar')
    (Join-Path $libraries 'net/minecraftforge/forge/1.20.1-47.4.10/forge-1.20.1-47.4.10-universal.jar')
    (Join-Path $libraries 'net/minecraft/client/1.20.1-20230612.114412/client-1.20.1-20230612.114412-srg.jar')
    (Join-Path $libraries 'net/minecraftforge/mergetool/1.1.5/mergetool-1.1.5-api.jar')
    (Join-Path $libraries 'org/spongepowered/mixin/0.8.5/mixin-0.8.5.jar')
    (Join-Path $libraries 'org/ow2/asm/asm/9.8/asm-9.8.jar')
    (Join-Path $libraries 'org/ow2/asm/asm-tree/9.8/asm-tree-9.8.jar')
) -join [IO.Path]::PathSeparator

$output = Join-Path ([IO.Path]::GetTempPath()) ('udsd-visual-filter-' + [guid]::NewGuid())
$classes = (New-Item -ItemType Directory -Path (Join-Path $output 'classes')).FullName
$sources = Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot 'src') -Recurse -Filter '*.java'
& (Join-Path $JdkBin 'javac.exe') --release 17 -encoding UTF-8 -proc:none -cp $classpath -d $classes $sources.FullName
if ($LASTEXITCODE -ne 0) {
    throw 'Compilation failed.'
}

$config = 'udsd_pollution_visual_filter.mixins.json'
Copy-Item -LiteralPath (Join-Path $PSScriptRoot $config) -Destination $classes
$staged = Join-Path $output $mod.Name
Copy-Item -LiteralPath $baseJar -Destination $staged
& (Join-Path $JdkBin 'jar.exe') --update --file $staged -C $classes .
if ($LASTEXITCODE -ne 0) {
    throw 'JAR update failed.'
}

if ($Install) {
    if (!(Test-Path -LiteralPath $backup)) {
        [IO.File]::Copy($mod.FullName, $backup)
    }
    [IO.File]::Move($staged, $mod.FullName, $true)
    $mod.FullName
} else {
    $staged
}
