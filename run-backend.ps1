# Check Java version first
$javaCheck = & java -version 2>&1
if ($null -eq $javaCheck) {
    Write-Error "Java is not installed or not in the PATH. Please install Java (version 21 or later) to run the backend."
    exit
}

$MavenVersion = "3.9.6"
$TrackerRoot = $PSScriptRoot
$InstallDir = "$TrackerRoot\.maven"
$ZipFile = "$InstallDir\maven.zip"
$ExtractDir = "$InstallDir\extracted"

if (-not (Test-Path "$InstallDir\apache-maven-$MavenVersion\bin\mvn.cmd")) {
    Write-Host "Maven not found. Downloading portable Apache Maven $MavenVersion (approx 9MB)..." -ForegroundColor Cyan
    New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
    
    $Url = "https://archive.apache.org/dist/maven/maven-3/$MavenVersion/binaries/apache-maven-$MavenVersion-bin.zip"
    Invoke-WebRequest -Uri $Url -OutFile $ZipFile
    
    Write-Host "Extracting Maven..." -ForegroundColor Cyan
    Expand-Archive -Path $ZipFile -DestinationPath $ExtractDir -Force
    
    # Move files to final directory
    Move-Item -Path "$ExtractDir\apache-maven-$MavenVersion" -Destination "$InstallDir\apache-maven-$MavenVersion" -Force
    Remove-Item -Path $ZipFile -Force
    if (Test-Path $ExtractDir) {
        Remove-Item -Path $ExtractDir -Recurse -Force
    }
    Write-Host "Maven installation completed." -ForegroundColor Green
}

$MvnPath = "$InstallDir\apache-maven-$MavenVersion\bin\mvn.cmd"
Write-Host "Starting Spring Boot Backend on port 8080..." -ForegroundColor Green

# Change directory to backend folder and run Maven Spring Boot plugin
Push-Location "$TrackerRoot\backend"
try {
    & $MvnPath spring-boot:run
} finally {
    Pop-Location
}
