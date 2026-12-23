@echo off
setlocal
cd /d "%~dp0"
set "JAVA_EXE=java"
if exist "%ProgramFiles%\Java\jdk-21\bin\java.exe" set "JAVA_EXE=%ProgramFiles%\Java\jdk-21\bin\java.exe"
if defined JAVA_HOME if exist "%JAVA_HOME%\bin\java.exe" set "JAVA_EXE=%JAVA_HOME%\bin\java.exe"
"%JAVA_EXE%" @user_jvm_args.txt @libraries/net/minecraftforge/forge/1.20.1-47.4.10/win_args.txt nogui %*
exit /b %errorlevel%
