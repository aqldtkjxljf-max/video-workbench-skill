[CmdletBinding()]
param([string]$Workspace=(Join-Path $env:USERPROFILE 'VideoWorkbench'),[switch]$InstallDependencies,[string]$NodePath)
$ErrorActionPreference='Stop'
$snapshotRoot=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../assets/workbench'))
$workspaceRoot=[IO.Path]::GetFullPath($Workspace)
if($workspaceRoot -eq $snapshotRoot){throw '请使用技能目录以外的工作目录。'}
if(Test-Path -LiteralPath (Join-Path $workspaceRoot 'server.mjs')){
 Write-Output "保留已有工作台：$workspaceRoot"
}else{
 if((Test-Path -LiteralPath $workspaceRoot) -and @(Get-ChildItem -LiteralPath $workspaceRoot -Force).Count){throw '目标目录非空，请指定新的目录；不会覆盖其中的文件。'}
 New-Item -ItemType Directory -Path $workspaceRoot -Force | Out-Null
 Get-ChildItem -LiteralPath $snapshotRoot -Force | ForEach-Object {Copy-Item -LiteralPath $_.FullName -Destination $workspaceRoot -Recurse}
 Write-Output "已复制工作台：$workspaceRoot"
}
if($InstallDependencies){
 if(-not $NodePath){$NodePath=(Get-Command node -ErrorAction Stop).Source}
 $npmPath=Join-Path (Split-Path -Parent $NodePath) 'npm.cmd'
 if(-not(Test-Path -LiteralPath $npmPath)){$npmPath=(Get-Command npm.cmd -ErrorAction Stop).Source}
 Push-Location (Join-Path $workspaceRoot 'video-template')
 try{& $npmPath ci --no-audit --no-fund;if($LASTEXITCODE -ne 0){throw 'npm依赖安装失败，请查看上述错误。'}}finally{Pop-Location}
}
[pscustomobject]@{Workspace=$workspaceRoot;DependenciesInstalled=(Test-Path -LiteralPath (Join-Path $workspaceRoot 'video-template/node_modules/remotion/package.json'))}|ConvertTo-Json -Compress
