param([Parameter(Mandatory=$true)][string]$RequestPath)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$request = Get-Content -Raw -Encoding UTF8 -LiteralPath $RequestPath | ConvertFrom-Json
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
  $voices = @($synth.GetInstalledVoices() | Where-Object { $_.Enabled } | ForEach-Object {
    @{ name=$_.VoiceInfo.Name; culture=$_.VoiceInfo.Culture.Name; gender=$_.VoiceInfo.Gender.ToString() }
  })
  if ($request.action -eq 'voices') {
    ConvertTo-Json -InputObject $voices -Compress
    exit 0
  }
  if ($request.voice -notin $voices.name) { throw '所选音色不可用' }
  $synth.SelectVoice($request.voice)
  $synth.Rate = [int]$request.rate
  $synth.Volume = 100
  foreach ($segment in $request.segments) {
    $synth.SetOutputToWaveFile([string]$segment.output)
    $synth.Speak([string]$segment.text)
    $synth.SetOutputToNull()
  }
  '{"ok":true}'
} finally { $synth.Dispose() }

