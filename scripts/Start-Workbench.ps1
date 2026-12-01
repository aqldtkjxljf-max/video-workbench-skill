[CmdletBinding()]
param([string]$Workspace=(Join-Path $env:USERPROFILE 'VideoWorkbench'),[ValidateRange(1024,65525)][int]$Port=4321,[string]$NodePath)
$ErrorActionPreference='Stop'
$workspaceRoot=[IO.Path]::GetFullPath($Workspace)
$serverPath=Join-Path $workspaceRoot 'server.mjs'
if(-not(Test-Path -LiteralPath $serverPath)){throw '工作台不存在，请先运行Setup-Workbench.ps1。'}
if(-not $NodePath){$NodePath=(Get-Command node -ErrorAction Stop).Source}
if(-not(Test-Path -LiteralPath (Join-Path $workspaceRoot 'video-template/node_modules/remotion/package.json'))){throw '尚未安装依赖，请先运行Setup-Workbench.ps1 -InstallDependencies。'}
$configPath=Join-Path $workspaceRoot '.env.local'
$allowedKeys=@('VIDEO_AI_BASE_URL','VIDEO_AI_MODEL','VIDEO_AI_API_KEY','VIDEO_BROWSER_EXECUTABLE','VIDEO_KOKORO_PYTHON','VIDEO_KOKORO_MODEL_DIR')
if(Test-Path -LiteralPath $configPath){foreach($line in Get-Content -LiteralPath $configPath -Encoding UTF8){if($line -match '^([A-Z_]+)=(.*)$' -and $allowedKeys -contains $Matches[1]){[Environment]::SetEnvironmentVariable($Matches[1],$Matches[2].Trim().Trim('"').Trim("'"),'Process')}}}
$runtimePath=Join-Path $workspaceRoot '.runtime';New-Item -ItemType Directory -Path $runtimePath -Force|Out-Null
for($candidate=$Port;$candidate -lt $Port+10;$candidate++){
 $url="http://127.0.0.1:$candidate"
 try{$info=Invoke-RestMethod "$url/api/workbench-info" -TimeoutSec 2;if($info.root -eq $workspaceRoot){[pscustomobject]@{Workspace=$workspaceRoot;Url="$url/viewer.html";AlreadyRunning=$true}|ConvertTo-Json -Compress;exit 0}}catch{}
 $listener=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,$candidate)
 try{$listener.Start();$listener.Stop()}catch{continue}
 $previousPort=$env:PORT;$env:PORT=[string]$candidate
 try{$process=Start-Process -FilePath $NodePath -ArgumentList @('"'+$serverPath+'"') -WorkingDirectory $workspaceRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $runtimePath "server-$candidate.log") -RedirectStandardError (Join-Path $runtimePath "server-$candidate.error.log") -PassThru}finally{$env:PORT=$previousPort}
 for($try=0;$try -lt 40;$try++){
  Start-Sleep -Milliseconds 250
  try{$info=Invoke-RestMethod "$url/api/workbench-info" -TimeoutSec 2;if($info.root -eq $workspaceRoot){[pscustomobject]@{Workspace=$workspaceRoot;Url="$url/viewer.html";Pid=$process.Id}|ConvertTo-Json -Compress;exit 0}}catch{}
  if($process.HasExited){throw "启动失败，请检查 $runtimePath 中的日志。"}
 }
 throw '启动超时，请查看日志；没有停止其他进程。'
}
throw '附近端口均已占用，请指定另一个端口。'
