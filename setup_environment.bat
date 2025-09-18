@echo off
echo FreshRetailNet-50K Environment Setup
echo ===================================
echo.

powershell -Command "& {exit 0}"
if %errorlevel% neq 0 (
    echo Loi: Khong tim thay Powershell. Sao gap duoc loi nay hay vay?
    pause
    exit /b 1
)

powershell -Command "& {exit ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)}"
if %errorlevel% equ 0 (
    echo Dang cai dat moi truong...
    powershell -ExecutionPolicy Bypass -File "%~dp0setup_environment.ps1"
) else (
    echo Can quyen quan tri vien de cai dat moi truong. Dang khoi dong lai...
    powershell -Command "& {Start-Process PowerShell.exe -ArgumentList '-ExecutionPolicy Bypass -File \"%~dp0setup_environment.ps1\"' -Verb RunAs}"
)

echo.
echo Cai dat hoan tat.
pause