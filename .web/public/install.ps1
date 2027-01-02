# The Minekube CLI installer for Windows, as a Minekube site serves it at /install.ps1:
#
#   powershell -c "irm https://minekube.com/install.ps1 | iex"
#
# It installs Bun when it is missing (with Bun's own installer) and upgrades one too old to run mk, then installs the
# CLI, `mk`, from a release with `bun add -g`, once its download matches the release's SHA256SUMS, and its tab
# completion for PowerShell. Run it again to upgrade. No admin rights: everything goes into your user profile, and
# Bun's bin folder onto your user PATH.
#
#   MINEKUBE_VERSION   a release to install, as its tag names it; `latest` by default
#   MINEKUBE_RELEASES  the GitHub releases the CLI comes from; the site that serves this script sets its own
#
# install.sh is the same for macOS and Linux.
# In a scope of its own, so `irm | iex` leaves the session it runs in as it was; `iex` parses all of it before it runs
# any, so a download cut short runs nothing.
& {
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue'
  Set-StrictMode -Version Latest

  # The site fills this in when it serves the script (apps/website/src/pages/install.ps1.ts).
  $releases = if ($env:MINEKUBE_RELEASES) { $env:MINEKUBE_RELEASES } else { 'https://github.com/minekube/minekube/releases' }
  $version = if ($env:MINEKUBE_VERSION) { $env:MINEKUBE_VERSION } else { 'latest' }
  # The oldest Bun that runs mk: engines.bun in tools/minekube-cli/package.json.
  $bunFloor = '1.4.4'
  # Where the CLI's package stays once it matches SHA256SUMS: Bun's global install refers to it.
  $keep = Join-Path $HOME '.minekube\cli'

  # https, or http only to this machine (a release served for a test).
  if ($releases -notmatch '^https?://') { throw 'No releases to install from: set MINEKUBE_RELEASES' }
  if ($releases -notmatch '^https://' -and $releases -notmatch '^http://(localhost|127\.0\.0\.1)(:[0-9]+)?(/|$)') {
    throw "MINEKUBE_RELEASES must be an https:// URL, not $releases"
  }
  if ($version -cnotmatch '^[A-Za-z0-9._-]+$') { throw "MINEKUBE_VERSION must be a release's tag, such as v1.2.3, or latest, not $version" }

  # Bun runs mk. Use the one on PATH, else the one Bun's installer left in ~\.bun, else install it.
  $bunHome = if ($env:BUN_INSTALL) { $env:BUN_INSTALL } else { Join-Path $HOME '.bun' }
  $bunBin = Join-Path $bunHome 'bin'
  $installedBun = $false
  $onPath = Get-Command bun -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($onPath) {
    $bun = $onPath.Source
  } elseif (Test-Path (Join-Path $bunBin 'bun.exe')) {
    $bun = Join-Path $bunBin 'bun.exe'
  } else {
    Write-Output 'Installing Bun, which runs mk (https://bun.com)'
    # In a PowerShell of its own, as Bun's docs run it: its installer may end the session it runs in. TLS 1.2, which
    # Windows PowerShell 5.1 may not offer by default.
    $shell = (Get-Process -Id $PID).Path
    & $shell -NoProfile -ExecutionPolicy Bypass -Command '[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12; irm https://bun.sh/install.ps1 | iex' | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "Bun's installer failed with exit code $LASTEXITCODE" }
    $bun = Join-Path $bunBin 'bun.exe'
    $installedBun = $true
  }
  # Its version without a -prerelease or +build.
  $bunVersion = {
    $text = (& $bun --version | Out-String).Trim()
    if ($text -notmatch '^([0-9]+\.[0-9]+\.[0-9]+)') { throw "$bun --version says `"$text`", not a version" }
    @{ Text = $text; Version = [version]$Matches[1] }
  }
  $have = & $bunVersion
  if ($have.Version -lt [version]$bunFloor) {
    Write-Output "Bun $($have.Text) is older than $bunFloor, which mk needs: upgrading it with bun upgrade"
    # Its output only when it fails.
    $log = & { $ErrorActionPreference = 'Continue'; & $bun upgrade 2>&1 | ForEach-Object { "$_" } }
    if ($LASTEXITCODE -ne 0) { $log | Write-Output }
    $have = & $bunVersion
    if ($have.Version -lt [version]$bunFloor) { throw "mk needs Bun $bunFloor or newer, and $bun is $($have.Text): upgrade it, then run this again" }
  }

  $base = if ($version -eq 'latest') { "$releases/latest/download" } else { "$releases/download/$version" }
  $url = "$base/minekube-cli.tgz"
  Write-Output "Installing mk from $url"
  # A download every run, so a run with `latest` upgrades. TLS 1.2 or newer, as the session had it after.
  New-Item -ItemType Directory -Force -Path $keep | Out-Null
  $sumsFile = Join-Path $keep 'SHA256SUMS.download'
  $download = Join-Path $keep 'minekube-cli.tgz.download'
  $protocols = [Net.ServicePointManager]::SecurityProtocol
  try {
    [Net.ServicePointManager]::SecurityProtocol = $protocols -bor [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -UseBasicParsing -Uri "$base/SHA256SUMS" -OutFile $sumsFile
    Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $download
    $want = Get-Content $sumsFile | ForEach-Object { if ($_ -match '^([0-9a-fA-F]{64})  minekube-cli\.tgz$') { $Matches[1] } } | Select-Object -First 1
    if (-not $want) { throw "$base/SHA256SUMS has no minekube-cli.tgz" }
    if ((Get-FileHash -Algorithm SHA256 -Path $download).Hash -ne $want) { throw "$url does not match $base/SHA256SUMS, so it is not installed" }
    $tgz = Join-Path $keep 'minekube-cli.tgz'
    Move-Item -Force -Path $download -Destination $tgz
  } finally {
    [Net.ServicePointManager]::SecurityProtocol = $protocols
    Remove-Item -Force -ErrorAction SilentlyContinue -Path $sumsFile, $download
  }
  # As ./minekube-cli.tgz, the way Bun reads a tarball on any drive.
  Push-Location -LiteralPath $keep
  try {
    # Its output only when it fails.
    $log = & { $ErrorActionPreference = 'Continue'; & $bun add -g ./minekube-cli.tgz 2>&1 | ForEach-Object { "$_" } }
    if ($LASTEXITCODE -ne 0) {
      $log | Write-Output
      throw "bun add -g $tgz failed with exit code $LASTEXITCODE"
    }
  } finally {
    Pop-Location
  }

  $bin = (& $bun pm bin -g | Out-String).Trim()
  # On your user PATH for every new terminal, and in this one's for the rest of this run. Read and written in the
  # registry as it is: entries such as %USERPROFILE%\go\bin stay unexpanded, and the value stays the kind it is.
  $same = { param($entry) [Environment]::ExpandEnvironmentVariables($entry).TrimEnd('\') -eq $bin.TrimEnd('\') }
  $environment = (Get-Item -Path 'HKCU:').OpenSubKey('Environment', $true)
  try {
    $userPath = $environment.GetValue('Path', '', [Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)
    $entries = @($userPath -split ';' | Where-Object { $_ })
    if (-not ($entries | Where-Object { & $same $_ })) {
      $kind = if ($null -ne $environment.GetValue('Path')) { $environment.GetValueKind('Path') } else { [Microsoft.Win32.RegistryValueKind]::ExpandString }
      $environment.SetValue('Path', (($entries + $bin) -join ';'), $kind)
      # Windows tells the programs that start terminals, such as Explorer, as SetEnvironmentVariable would.
      if (-not ('Minekube.Installer' -as [Type])) {
        Add-Type -Namespace Minekube -Name Installer -MemberDefinition '[DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Auto)] public static extern IntPtr SendMessageTimeout(IntPtr hWnd, uint Msg, UIntPtr wParam, string lParam, uint fuFlags, uint uTimeout, out UIntPtr lpdwResult);'
      }
      $result = [UIntPtr]::Zero
      [Minekube.Installer]::SendMessageTimeout([IntPtr]0xffff, 0x1a, [UIntPtr]::Zero, 'Environment', 2, 5000, [ref]$result) | Out-Null
    }
  } finally {
    $environment.Close()
  }
  $wasOnPath = [bool](($env:Path -split ';') | Where-Object { $_ -and (& $same $_) })
  if (-not $wasOnPath) { $env:Path = "$bin;$env:Path" }

  # Never failing the install: tab completion is a convenience. What it says, such as an execution policy that keeps
  # PowerShell from loading it, is worth reading.
  & {
    $ErrorActionPreference = 'Continue'
    & (Join-Path $bin 'mk.exe') completions install --shell powershell 2>&1 | ForEach-Object { Write-Output "$_" }
    if ($LASTEXITCODE -ne 0) { Write-Output 'Tab completion is not set up: run mk completions install --shell powershell to try again.' }
  }

  if ($wasOnPath -and -not $installedBun) {
    Write-Output 'Done. Run: mk login'
  } else {
    Write-Output 'Done. Open a new terminal, then run: mk login'
  }
}
