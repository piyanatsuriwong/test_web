@echo off
echo 🚀 Starting Web Security Testing Environment
echo.

echo 📦 Installing dependencies (if needed)...
call npm install

echo.
echo 🌐 Starting vulnerable web application...
echo ⚠️  WARNING: This application contains intentional vulnerabilities!
echo 📱 Web interface will be available at: http://localhost:3000
echo.

start http://localhost:3000
node server.js