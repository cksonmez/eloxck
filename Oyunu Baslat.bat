@echo off
rem eloxck: cift tiklayinca oyunu kendi penceresinde (sekmesiz) acar.
rem Asil isi baslat.pyw yapar; pythonw siyah pencere gostermeden calistirir.
cd /d "%~dp0"
where pythonw >nul 2>nul
if %errorlevel%==0 (
  start "" pythonw "%~dp0baslat.pyw"
) else (
  start "" pyw "%~dp0baslat.pyw"
)
