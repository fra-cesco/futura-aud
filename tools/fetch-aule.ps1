<#
  Scarica l'occupazione delle aule dall'Agenda Web UNISA (EasyCourse, pagina pubblica
  "Occupazione delle aule") e genera js/data-aule.js per l'app.

  - Edifici: quelli dove si tengono le lezioni dell'area economica (DISA-MIS) a Fisciano.
  - Giorni: oggi + i successivi ($Days in tutto), fuso orario Europe/Rome.
  - Privacy: degli eventi si tengono solo aula, orario, tipo e titolo della lezione.
    Nomi, e-mail e codici di docenti e prenotanti NON vengono salvati.
  - Se UNISA non risponde, riusa il file giÃ  pubblicato su GitHub Pages; se manca anche
    quello lascia il file com'Ã¨ (l'app torna alla disponibilitÃ  simulata).

  Uso:  pwsh tools/fetch-aule.ps1        (gira anche con Windows PowerShell 5.1)
#>
param(
  [string]$Out = (Join-Path $PSScriptRoot '..\js\data-aule.js'),
  [int]$Days = 10
)
$ErrorActionPreference = 'Stop'

$Buildings = [ordered]@{
  'FINV-06A'    = 'Edificio D2'
  'FINV-05E'    = 'Edificio D1'
  'FSTEC-02-03' = 'Edificio C'
  'FINV-04D'    = 'Edificio C2'
  'FINV-02B'    = 'Edificio B2'
}
$Url       = 'https://easycourse.unisa.it/AgendaStudenti/rooms_call.php'
$Source    = 'https://easycourse.unisa.it/AgendaStudenti/index.php?view=rooms&include=rooms&_lang=it'
$Published = 'https://fra-cesco.github.io/futura-aud/js/data-aule.js'
$WithTitle = @('Lezione', 'Seminario', 'Convegno', 'Master')

function Get-RomeNow {
  foreach ($id in 'Europe/Rome', 'W. Europe Standard Time') {
    try {
      $tz = [TimeZoneInfo]::FindSystemTimeZoneById($id)
      return [TimeZoneInfo]::ConvertTimeFromUtc([DateTime]::UtcNow, $tz)
    } catch { }
  }
  return [DateTime]::Now
}
function ConvertTo-Minutes([string]$hms) { $p = $hms.Split(':'); return [int]$p[0] * 60 + [int]$p[1] }
function Write-Utf8([string]$path, [string]$text) {
  [IO.File]::WriteAllText([IO.Path]::GetFullPath($path), $text, (New-Object System.Text.UTF8Encoding $false))
}

# PowerShell 5.1 limita la dimensione del JSON deserializzabile: si alza il limite
if ($PSVersionTable.PSVersion.Major -lt 6) {
  Add-Type -AssemblyName System.Web.Extensions
  $serializer = New-Object System.Web.Script.Serialization.JavaScriptSerializer
  $serializer.MaxJsonLength = [int]::MaxValue
}
function Read-Json([string]$text) {
  if ($serializer) { return $serializer.DeserializeObject($text) }  # dizionari
  return $text | ConvertFrom-Json -AsHashtable                        # PowerShell 7
}

try {
  $today = (Get-RomeNow).Date
  $rooms = [ordered]@{}
  $daysOut = [ordered]@{}

  for ($i = 0; $i -lt $Days; $i++) {
    $d = $today.AddDays($i)
    $body = 'form_type=rooms&_lang=it&date=' + $d.ToString('dd-MM-yyyy') +
      (($Buildings.Keys | ForEach-Object { '&sede%5B%5D=' + [uri]::EscapeDataString($_) }) -join '')
    $resp = Invoke-WebRequest -Uri $Url -Method Post -Body $body -ContentType 'application/x-www-form-urlencoded' `
      -TimeoutSec 90 -UserAgent 'futura-aud-aule/1.0' -UseBasicParsing
    $res = Read-Json $resp.Content

    foreach ($b in $Buildings.Keys) {
      $area = $res['area_rooms'][$b]
      if (-not $area) { continue }
      foreach ($r in $area.Values) {
        if ([int]$r['visible'] -ne 1 -or $rooms.Contains($r['room_code'])) { continue }
        $rooms[$r['room_code']] = [ordered]@{ id = $r['room_code']; name = ([string]$r['room_name']).Trim(); b = $b; seats = [int]$r['capacity'] }
      }
    }

    $day = [ordered]@{}
    foreach ($e in @($res['events'])) {
      if (-not $e -or [string]$e['Annullato'] -ne '0') { continue }
      $title = ''
      if ($WithTitle -contains $e['type']) { $title = (([string]$e['name']) -replace '\s+', ' ').Trim() }
      $code = [string]$e['CodiceAula']
      if (-not $day.Contains($code)) { $day[$code] = New-Object System.Collections.ArrayList }
      [void]$day[$code].Add(@((ConvertTo-Minutes $e['from']), (ConvertTo-Minutes $e['to']), [string]$e['type'], $title))
    }
    $daysOut[$d.ToString('yyyy-MM-dd')] = $day
    Start-Sleep -Milliseconds 400   # gentili con il server
  }

  if ($rooms.Count -eq 0) { throw 'UNISA non ha restituito nessuna aula' }

  $data = [ordered]@{
    updatedAt = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
    source    = $Source
    buildings = $Buildings
    rooms     = @($rooms.Values)
    days      = $daysOut
  }
  $json = $data | ConvertTo-Json -Depth 8 -Compress
  $js = "/* Generato da tools/fetch-aule.ps1 con i dati pubblici dell'Agenda Web UNISA. Non modificare a mano. */`n" +
        "window.FA = window.FA || {};`nFA.liveRooms = $json;`n"
  Write-Utf8 $Out $js
  $events = 0; foreach ($d in $daysOut.Values) { foreach ($l in $d.Values) { $events += $l.Count } }
  Write-Host "OK: $($rooms.Count) aule, $events prenotazioni su $Days giorni -> $Out"
}
catch {
  Write-Warning "Dati UNISA non scaricati: $($_.Exception.Message)"
  try {
    $prev = (Invoke-WebRequest -Uri $Published -UseBasicParsing -TimeoutSec 30).Content
    if ($prev -is [byte[]]) { $prev = [Text.Encoding]::UTF8.GetString($prev) }
    if ($prev -match 'FA\.liveRooms = \{') { Write-Utf8 $Out $prev; Write-Host 'Riuso i dati giÃ  pubblicati.' }
    else { Write-Host 'Nessun dato pubblicato da riusare: resta il file attuale.' }
  } catch { Write-Host 'Nessun dato pubblicato da riusare: resta il file attuale.' }
}
