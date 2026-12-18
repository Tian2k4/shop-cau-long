[CmdletBinding()]
param(
    [switch]$Check,
    [switch]$Bugs,
    [string]$Gate,
    [string]$NotesRoot
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
if (-not $NotesRoot) {
    $NotesRoot = Join-Path (Split-Path -Parent $PSScriptRoot) '.agents/notes'
}

function Get-NoteField([string]$Content, [string]$Name) {
    $fieldMatch = [regex]::Match($Content, '(?m)^' + [regex]::Escape($Name) + ':[ \t]*(.*?)[ \t]*\r?$')
    if ($fieldMatch.Success) { return $fieldMatch.Groups[1].Value.Trim() }
    return ''
}

function Test-Filled([string]$Value) {
    return -not [string]::IsNullOrWhiteSpace($Value) -and $Value -notin @('-', 'none')
}

$proposedRoot = Join-Path $NotesRoot 'proposed'
$implementedRoot = Join-Path $NotesRoot 'implemented'
$bugsRoot = Join-Path $NotesRoot 'bugs'
foreach ($requiredRoot in @($proposedRoot, $implementedRoot, $bugsRoot)) {
    if (-not (Test-Path -LiteralPath $requiredRoot -PathType Container)) {
        throw "Missing notes directory: $requiredRoot"
    }
}
if ($Gate -and $Gate -notmatch '^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$') {
    throw 'Invalid proposal ID for -Gate.'
}

$issues = New-Object 'System.Collections.Generic.List[string]'
$proposals = @{}
$decisionStatus = @{
    'Pending' = 'proposed'
    'Changes Requested' = 'changes_requested'
    'Approved' = 'approved'
    'Rejected' = 'rejected'
}

foreach ($file in @(Get-ChildItem -LiteralPath $proposedRoot -Filter '*.md' -File | Where-Object { $_.Name -ne '_TEMPLATE.md' })) {
    $content = Get-Content -LiteralPath $file.FullName -Raw -Encoding UTF8
    $id = Get-NoteField $content 'ID'
    $reviewMatch = [regex]::Match($content, '(?ms)^## 9\. Human Review[^\r\n]*\r?\n(.*?)(?=^## |\z)')
    $review = $reviewMatch.Groups[1].Value
    $decision = Get-NoteField $review 'Decision'
    $status = Get-NoteField $content 'Status'
    if ($id -ne $file.BaseName -or $id -notmatch '^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$') {
        $issues.Add("$($file.Name): ID must match the filename and date-slug-owner format.")
    }
    if (-not $decisionStatus.ContainsKey($decision)) {
        $issues.Add("$($file.Name): missing or invalid Human Review decision.")
    } elseif ($status -ne $decisionStatus[$decision]) {
        $issues.Add("$($file.Name): proposal Status does not match Decision.")
    }
    if ($decision -eq 'Approved') {
        foreach ($field in @('Reviewer', 'Review Date', 'Approval Source')) {
            if (-not (Test-Filled (Get-NoteField $review $field))) {
                $issues.Add("$($file.Name): Approved requires $field.")
            }
        }
    }
    if ($decision -eq 'Rejected' -and -not (Test-Filled (Get-NoteField $review 'Scope of Rejection'))) {
        $issues.Add("$($file.Name): Rejected requires Scope of Rejection.")
    }
    $proposals[$file.BaseName] = [pscustomobject]@{
        ID = $file.BaseName
        Decision = $decision
        Implementation = '-'
        Git = '-'
        Overrides = (Get-NoteField $content 'Overrides')
    }
}

foreach ($proposal in @($proposals.Values)) {
    if (Test-Filled $proposal.Overrides) {
        if ($proposal.Overrides -eq $proposal.ID -or -not $proposals.ContainsKey($proposal.Overrides)) {
            $issues.Add("$($proposal.ID): Overrides must reference another existing proposal.")
        }
    }
}

foreach ($folder in @(Get-ChildItem -LiteralPath $implementedRoot -Directory | Where-Object { $_.Name -ne '_TEMPLATE' })) {
    $id = $folder.Name
    $planPath = Join-Path $folder.FullName 'plan.md'
    $statusPath = Join-Path $folder.FullName 'status.md'
    if (-not (Test-Path -LiteralPath $planPath) -or -not (Test-Path -LiteralPath $statusPath)) {
        $issues.Add("${id}: implementation requires plan.md and status.md.")
        continue
    }
    if (-not $proposals.ContainsKey($id) -or $proposals[$id].Decision -ne 'Approved') {
        $issues.Add("${id}: implementation requires an Approved proposal.")
    }
    $plan = Get-Content -LiteralPath $planPath -Raw -Encoding UTF8
    $statusContent = Get-Content -LiteralPath $statusPath -Raw -Encoding UTF8
    $status = Get-NoteField $statusContent 'Status'
    $gitStatus = Get-NoteField $statusContent 'Git'
    if ((Get-NoteField $plan 'ID') -ne $id -or (Get-NoteField $statusContent 'ID') -ne $id) {
        $issues.Add("${id}: plan/status ID must match the directory.")
    }
    if ((Get-NoteField $plan 'Proposal') -ne ".agents/notes/proposed/$id.md") {
        $issues.Add("${id}: plan must link to its proposal.")
    }
    if ($status -notin @('planned', 'in_progress', 'blocked', 'validation', 'completed')) {
        $issues.Add("${id}: invalid implementation Status.")
    }
    if ($gitStatus -notin @('not_requested', 'local_only', 'committed', 'pushed', 'merged')) {
        $issues.Add("${id}: invalid Git status.")
    }
    if ($proposals.ContainsKey($id)) {
        $proposals[$id].Implementation = $status
        $proposals[$id].Git = $gitStatus
    }
}

$bugRows = @()
foreach ($file in @(Get-ChildItem -LiteralPath $bugsRoot -Filter 'BUG-*.md' -File)) {
    $content = Get-Content -LiteralPath $file.FullName -Raw -Encoding UTF8
    $id = Get-NoteField $content 'ID'
    $status = Get-NoteField $content 'Status'
    $severity = Get-NoteField $content 'Severity'
    if ($id -notmatch '^BUG-[a-z0-9]+-\d{3}$' -or -not $file.BaseName.StartsWith($id + '-')) {
        $issues.Add("$($file.Name): invalid bug ID or filename.")
    }
    if ($status -notin @('open', 'investigating', 'fix-in-progress', 'fixed', 'wont-fix', 'duplicate', 'invalid')) {
        $issues.Add("$($file.Name): invalid bug Status.")
    }
    if ($severity -notin @('critical', 'high', 'medium', 'low')) {
        $issues.Add("$($file.Name): invalid bug Severity.")
    }
    $bugRows += [pscustomobject]@{ ID = $id; Status = $status; Severity = $severity; File = $file.Name }
}
foreach ($duplicate in @($bugRows | Group-Object ID | Where-Object { $_.Count -gt 1 })) {
    $issues.Add("Duplicate bug ID: $($duplicate.Name)")
}

if ($issues.Count -gt 0) { throw ($issues -join [Environment]::NewLine) }
if ($Gate) {
    if (-not $proposals.ContainsKey($Gate) -or $proposals[$Gate].Decision -ne 'Approved') {
        throw "GATE BLOCKED: $Gate is missing or not Approved."
    }
    Write-Host "PASS: Approval gate for $Gate. This does not authorize Git actions."
} elseif ($Check) {
    Write-Host "PASS: Notes consistency ($($proposals.Count) proposals, $($bugRows.Count) bugs)."
} elseif ($Bugs) {
    if ($bugRows.Count -eq 0) { Write-Host 'No bug notes.' }
    else { $bugRows | Sort-Object ID | Format-Table -AutoSize }
} else {
    if ($proposals.Count -eq 0) { Write-Host 'No proposals.' }
    else { $proposals.Values | Sort-Object ID | Format-Table ID, Decision, Implementation, Git, Overrides -AutoSize }
}
