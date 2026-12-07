param([Parameter(Mandatory=$true)][string]$JobsFile)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$speaker = [System.Speech.Synthesis.SpeechSynthesizer]::new()
try {
  $mandarin = $speaker.GetInstalledVoices() | Where-Object { $_.Enabled -and $_.VoiceInfo.Culture.Name -eq 'zh-CN' } | Select-Object -First 1
  if (!$mandarin) { throw 'Install a Windows Mandarin (zh-CN) speech voice to render narration.' }
  $speaker.SelectVoice($mandarin.VoiceInfo.Name)
  $speaker.Rate = 0
  $format = [System.Speech.AudioFormat.SpeechAudioFormatInfo]::new(24000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
  $jobs = Get-Content -LiteralPath $JobsFile -Raw -Encoding UTF8 | ConvertFrom-Json
  foreach ($job in $jobs) {
    $speaker.SetOutputToWaveFile($job.file, $format)
    $speaker.Speak($job.text)
    $speaker.SetOutputToNull()
  }
} finally {
  $speaker.Dispose()
}
