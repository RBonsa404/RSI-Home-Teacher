@echo off
rem Lance l'API en RECETTE : profil prod (le meme qu'en ligne), base locale rsi_recette, port 8081.
rem Le site se lance a part avec : npm run start:recette (dans rsi-home-teacher-web).
cd /d "%~dp0"
if exist "C:\Program Files\Java\jdk-21.0.12" set "JAVA_HOME=C:\Program Files\Java\jdk-21.0.12"
set "PATH=%JAVA_HOME%\bin;%PATH%"

rem Base de recette (creee si absente) sur le PostgreSQL local du port 5433.
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -p 5433 -U rsi -d postgres -tAc "select 1 from pg_database where datname='rsi_recette'" | findstr 1 >nul || "C:\Program Files\PostgreSQL\18\bin\psql.exe" -p 5433 -U rsi -d postgres -c "create database rsi_recette"

set "SPRING_PROFILES_ACTIVE=prod"
set "PORT=8081"
set "JDBC_URL=jdbc:postgresql://localhost:5433/rsi_recette"
set "DB_USER=rsi"
set "DB_PASSWORD="
set "JWT_SECRET=recette-locale-cle-jwt-non-secrete-0123456789abcdef"
rem http://localhost : application Android d'essai sur emulateur (adb reverse tcp:8081 tcp:8081)
set "CORS_ORIGINES=http://localhost:4300,http://localhost"
set "FRONT_URL=http://localhost:4300"
set "COOKIE_SECURE=false"
set "TACHES_JETON=recette-locale"
set "APP_AMORCAGE=true"

rem Mot de passe provisoire des comptes du Club (12 caracteres au moins), demande s'il n'est pas deja defini.
if not defined APP_COMPTES_MOT_DE_PASSE set /p "APP_COMPTES_MOT_DE_PASSE=Mot de passe provisoire des comptes du Club (12 caracteres au moins) : "

call mvn -o -q spring-boot:run
