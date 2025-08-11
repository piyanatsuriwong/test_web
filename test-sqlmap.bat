@echo off
echo 🔍 Testing SQLmap Installation and Basic SQL Injection
echo.

echo 📡 Step 1: Starting vulnerable web application...
start /B node server.js
timeout /t 5 >nul

echo.
echo 🐍 Step 2: Testing Python and SQLmap...
python --version
echo.

echo 🔧 Step 3: Testing SQLmap basic functionality...
python tools\sqlmap-master\sqlmap.py --version
echo.

echo 🎯 Step 4: Running basic SQL injection tests...
echo.

echo Testing GET Parameter Injection:
python tools\sqlmap-master\sqlmap.py -u "http://localhost:3000/api/user?id=1" --batch --level=1 --risk=1

echo.
echo Testing POST Parameter Injection:
python tools\sqlmap-master\sqlmap.py -u "http://localhost:3000/api/login" --data="username=admin&password=test" --batch --level=1

echo.
echo Testing Search Parameter Injection:
python tools\sqlmap-master\sqlmap.py -u "http://localhost:3000/api/search?q=test" --batch --level=1

echo.
echo 🏁 SQLmap testing completed!
echo Check the results above for detected vulnerabilities.
echo.
pause