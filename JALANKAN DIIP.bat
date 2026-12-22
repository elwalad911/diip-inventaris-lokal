@echo off
setlocal
cd /d "%~dp0"
title DIIP Inventaris - Localhost

echo ============================================
echo       DIIP INVENTARIS - LOCALHOST
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js belum terpasang.
  echo Silakan instal Node.js versi 18 atau lebih baru dari https://nodejs.org
  echo Setelah instalasi selesai, jalankan file ini kembali.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Memasang dependency aplikasi untuk pertama kali...
  call npm install
  if errorlevel 1 (
    echo.
    echo Instalasi dependency gagal. Periksa koneksi internet lalu coba lagi.
    pause
    exit /b 1
  )
)

echo.
echo Menjalankan aplikasi...
echo Buka http://localhost:5173 pada browser.
echo Tekan Ctrl+C di jendela ini untuk menghentikan aplikasi.
echo.
call npm run dev
pause
