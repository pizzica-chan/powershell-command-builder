# 手元の PowerShell に入っているコマンドの引数を書き出す。使い方: pwsh reflect.ps1 meta7.json
$out = [ordered]@{}
Get-Module -ListAvailable Microsoft.PowerShell.*, PSReadLine, ThreadJob, Microsoft.WSMan.Management | Import-Module -ErrorAction SilentlyContinue
$common = [System.Management.Automation.PSCmdlet]::CommonParameters + [System.Management.Automation.PSCmdlet]::OptionalCommonParameters
foreach ($c in Get-Command -CommandType Cmdlet, Function -Module Microsoft.PowerShell.*, CimCmdlets, PSReadLine, ThreadJob, PackageManagement, PowerShellGet, Microsoft.PowerShell.PSResourceGet, Microsoft.WSMan.Management) {
  $ps = [ordered]@{}
  if (-not $c.Parameters) { $skip += "$($c.Name) "; continue }
  foreach ($p in $c.Parameters.Values) {
    if ($p.Name -in $common) { continue }
    $sets = [ordered]@{}
    foreach ($k in $p.ParameterSets.Keys) { $s = $p.ParameterSets[$k]; $sets[$k] = [ordered]@{ pos = if ($s.Position -ge 0) { $s.Position } else { -1 }; m = $s.IsMandatory; vp = $s.ValueFromPipeline; vn = $s.ValueFromPipelineByPropertyName; vr = $s.ValueFromRemainingArguments } }
    $t = $p.ParameterType
    $e = if ($t.IsArray) { $t.GetElementType() } else { $t }
    if ($e.IsGenericType -and $e.Name -like 'Nullable*') { $e = $e.GetGenericArguments()[0] }
    $vals = @($p.Attributes | Where-Object { $_ -is [ValidateSet] } | ForEach-Object ValidValues)
    if (-not $vals -and $e.IsEnum) { $vals = [enum]::GetNames($e) }
    $ps[$p.Name] = [ordered]@{ type = $t.FullName; aliases = @($p.Aliases); sets = $sets; values = $vals; dyn = $p.IsDynamic }
  }
  $out[$c.Name] = [ordered]@{ module = $c.ModuleName; def = $c.DefaultParameterSet; should = $c.Parameters.ContainsKey('WhatIf'); params = $ps }
}
$al = [ordered]@{}; Get-Alias | ForEach-Object { $al[$_.Name] = $_.Definition }
@{ cmds = $out; aliases = $al } | ConvertTo-Json -Depth 8 -Compress | Set-Content $args[0]
$out.Count; $skip
