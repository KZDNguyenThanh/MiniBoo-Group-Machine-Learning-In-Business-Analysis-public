function Test-CommandExists {
    param ($command)
    $oldPreference = $ErrorActionPreference
    $ErrorActionPreference = 'stop'
    try {
        if (Get-Command $command) { return $true }
    } catch {
        return $false
    } finally {
        $ErrorActionPreference = $oldPreference
    }
}


# Conda check
if (-not (Test-CommandExists conda)) {
    Write-Host "Khong tim thay Conda. Vui long cai dat Miniconda.`n`n"
    Start-Process "https://www.anaconda.com/download"
    exit
}

# Perform installation
try {
    Write-Host "Dang tao moi truong ao py3.8_frn..."
    conda create --name py3.8_frn python=3.8 -y

    Write-Host "Dang cai dat thu vien..."
    conda run -n py3.8_frn pip install -r ./requirements.txt

    Write-Host "Dang cai dat duckdb..."
    conda run -n py3.8_frn pip install duckdb --only-binary=:all:

}
catch {
    $errorMessage = "Phat hien loi:`n$($_.Exception.Message)"
    Write-Host $errorMessage -ForegroundColor Red
    $_.Exception | Out-File -FilePath "setup_error_log.txt"
    Write-Host "Chi tiet loi da duoc luu vao 'setup_error_log.txt'"
}