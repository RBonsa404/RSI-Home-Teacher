@echo off
rem Lance l'API RSI Home Teacher en local (profil dev, base PostgreSQL sur le port 5433).
cd /d "%~dp0"
if exist "C:\Program Files\Java\jdk-21.0.12" set "JAVA_HOME=C:\Program Files\Java\jdk-21.0.12"
set "PATH=%JAVA_HOME%\bin;%PATH%"
call mvn -o -q spring-boot:run
