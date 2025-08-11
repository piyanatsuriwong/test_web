const express = require('express');
const sqlite3 = require('sqlite3').verbose();

// สร้าง express app แบบง่าย
const app = express();
app.use(express.json());

// สร้างฐานข้อมูล in-memory
const db = new sqlite3.Database(':memory:');

// สร้างตารางและข้อมูลทดสอบ
db.serialize(() => {
    db.run(`CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT)`);
    db.run(`INSERT INTO users (username, password) VALUES ('admin', 'secret123')`);
    db.run(`INSERT INTO users (username, password) VALUES ('user1', 'password1')`);
});

// Vulnerable endpoint
app.get('/api/user', (req, res) => {
    const userId = req.query.id;
    const query = `SELECT * FROM users WHERE id = ${userId}`;
    
    console.log(`🔍 Executing query: ${query}`);
    
    db.all(query, (err, rows) => {
        if (err) {
            console.log(`❌ SQL Error: ${err.message}`);
            res.status(500).json({ error: err.message, query: query });
            return;
        }
        console.log(`✅ Query successful, returned ${rows.length} rows`);
        res.json({ users: rows, query: query });
    });
});

// เริ่มเซิร์ฟเวอร์
const server = app.listen(3001, () => {
    console.log('🚀 Test server running on port 3001');
    runTests();
});

// ฟังก์ชันทดสอบ
async function runTests() {
    const http = require('http');
    
    console.log('\n🔍 Starting SQL Injection Tests...\n');
    
    const tests = [
        { name: 'Normal Query', url: '/api/user?id=1' },
        { name: 'SQL Injection - OR 1=1', url: '/api/user?id=1 OR 1=1' },
        { name: 'SQL Injection - UNION', url: '/api/user?id=1 UNION SELECT 999,"hacked","password"' },
        { name: 'SQL Injection - Single Quote', url: "/api/user?id=1'" }
    ];
    
    for (const test of tests) {
        await new Promise(resolve => {
            console.log(`📝 Test: ${test.name}`);
            console.log(`   URL: GET ${test.url}`);
            
            const req = http.get(`http://localhost:3001${test.url}`, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        const result = JSON.parse(data);
                        if (result.error) {
                            console.log(`   🚨 SQL Error detected: ${result.error}`);
                        } else if (result.users && result.users.length > 0) {
                            console.log(`   ✅ Returned ${result.users.length} users`);
                            result.users.forEach(user => {
                                console.log(`      - ${user.username}: ${user.password}`);
                            });
                        }
                        console.log('');
                        resolve();
                    } catch (e) {
                        console.log(`   ❌ Invalid response: ${data}\n`);
                        resolve();
                    }
                });
            });
            
            req.on('error', (err) => {
                console.log(`   ❌ Request failed: ${err.message}\n`);
                resolve();
            });
        });
        
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    console.log('🏁 Tests completed!');
    console.log('\n📊 Summary:');
    console.log('✅ This demonstrates that the application is vulnerable to SQL injection');
    console.log('✅ Ready for testing with SQLmap or other security tools');
    console.log('\n💡 Next steps:');
    console.log('1. Install Python from https://www.python.org/downloads/');
    console.log('2. Download SQLmap from https://github.com/sqlmapproject/sqlmap');
    console.log('3. Run: python sqlmap.py -u "http://localhost:3000/api/user?id=1"');
    
    process.exit(0);
}

// Handle cleanup
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down test server...');
    server.close();
    process.exit(0);
});