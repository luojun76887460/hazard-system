# Git 自动安装脚本
# 以管理员身份运行此脚本

$ErrorActionPreference = "Stop"

Write-Host "正在下载 Git 安装程序..." -ForegroundColor Green

# 下载 Git 安装程序
$url = "https://github.com/git-for-windows/git/releases/download/v2.43.0.windows.1/Git-2.43.0-64-bit.exe"
$output = "$env:TEMP\git-installer.exe"

try {
    Invoke-WebRequest -Uri $url -OutFile $output -UseBasicParsing
    Write-Host "下载完成！" -ForegroundColor Green
} catch {
    Write-Host "下载失败，请手动下载：" -ForegroundColor Red
    Write-Host $url -ForegroundColor Yellow
    pause
    exit 1
}

Write-Host "正在安装 Git（静默模式）..." -ForegroundColor Green

# 静默安装
Start-Process -FilePath $output -Args "/VERYSILENT /NORESTART" -Wait

Write-Host "Git 安装完成！" -ForegroundColor Green
Write-Host "请重启 VS Code 以使用 Git。" -ForegroundColor Yellow

# 清理安装程序
Remove-Item $output -ErrorAction SilentlyContinue

pause
