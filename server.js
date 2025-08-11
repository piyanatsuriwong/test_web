const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Initialize SQLite database
const db = new sqlite3.Database(':memory:');

// Create tables and insert sample data
db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        password TEXT NOT NULL,
        email TEXT,
        role TEXT DEFAULT 'user'
    )`);

    // Products table
    db.run(`CREATE TABLE products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price DECIMAL(10,2),
        description TEXT,
        category_id INTEGER
    )`);

    // Insert sample data
    db.run("INSERT INTO users (username, password, email, role) VALUES ('admin', 'admin123', 'admin@test.com', 'admin')");
    db.run("INSERT INTO users (username, password, email, role) VALUES ('user1', 'password1', 'user1@test.com', 'user')");
    db.run("INSERT INTO users (username, password, email, role) VALUES ('guest', 'guest123', 'guest@test.com', 'guest')");

    db.run("INSERT INTO products (name, price, description, category_id) VALUES ('Laptop', 999.99, 'High-performance laptop', 1)");
    db.run("INSERT INTO products (name, price, description, category_id) VALUES ('Mouse', 29.99, 'Wireless mouse', 2)");
    db.run("INSERT INTO products (name, price, description, category_id) VALUES ('Keyboard', 79.99, 'Mechanical keyboard', 2)");
});

// VULNERABLE ENDPOINTS FOR TESTING

// 1. GET Parameter SQL Injection (Basic)
app.get('/api/user', (req, res) => {
    const userId = req.query.id;
    
    // VULNERABLE: Direct SQL injection
    const query = `SELECT * FROM users WHERE id = ${userId}`;
    
    db.all(query, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message, query: query });
            return;
        }
        res.json({ users: rows, query: query });
    });
});

// 2. POST Parameter SQL Injection
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    // VULNERABLE: Direct SQL injection in login
    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
    
    db.all(query, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message, query: query });
            return;
        }
        
        if (rows.length > 0) {
            res.json({ success: true, user: rows[0], query: query });
        } else {
            res.json({ success: false, message: 'Invalid credentials', query: query });
        }
    });
});

// 3. Search with LIKE SQL Injection
app.get('/api/search', (req, res) => {
    const searchTerm = req.query.q;
    
    // VULNERABLE: SQL injection in LIKE clause
    const query = `SELECT * FROM products WHERE name LIKE '%${searchTerm}%'`;
    
    db.all(query, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message, query: query });
            return;
        }
        res.json({ products: rows, query: query });
    });
});

// 4. Cookie-based SQL Injection
app.get('/api/profile', (req, res) => {
    const sessionId = req.headers.cookie ? req.headers.cookie.split('sessionId=')[1] : '';
    
    // VULNERABLE: SQL injection in cookie
    const query = `SELECT * FROM users WHERE id = (SELECT user_id FROM sessions WHERE session_id = '${sessionId}')`;
    
    // Simulate session table behavior
    db.all(`SELECT * FROM users WHERE id = ${sessionId || 1}`, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message, query: query });
            return;
        }
        res.json({ profile: rows[0] || null, query: query });
    });
});

// 5. Union-based SQL Injection
app.get('/api/product', (req, res) => {
    const productId = req.query.id;
    
    // VULNERABLE: Union injection possibility
    const query = `SELECT id, name, price FROM products WHERE id = ${productId}`;
    
    db.all(query, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message, query: query });
            return;
        }
        res.json({ product: rows[0] || null, query: query });
    });
});

// 6. Error-based SQL Injection
app.get('/api/category', (req, res) => {
    const categoryId = req.query.cat_id;
    
    // VULNERABLE: Error-based injection
    const query = `SELECT * FROM products WHERE category_id = ${categoryId}`;
    
    db.all(query, (err, rows) => {
        if (err) {
            // Expose error details (vulnerable)
            res.status(500).json({ 
                error: err.message, 
                sqlError: err.message,
                query: query 
            });
            return;
        }
        res.json({ products: rows, query: query });
    });
});

// Test endpoints info
app.get('/api/endpoints', (req, res) => {
    res.json({
        vulnerable_endpoints: [
            { method: 'GET', path: '/api/user?id=1', type: 'GET Parameter Injection' },
            { method: 'POST', path: '/api/login', body: 'username=admin&password=test', type: 'POST Parameter Injection' },
            { method: 'GET', path: '/api/search?q=laptop', type: 'LIKE Clause Injection' },
            { method: 'GET', path: '/api/profile', headers: 'Cookie: sessionId=1', type: 'Cookie Injection' },
            { method: 'GET', path: '/api/product?id=1', type: 'Union-based Injection' },
            { method: 'GET', path: '/api/category?cat_id=1', type: 'Error-based Injection' }
        ],
        note: "These endpoints are intentionally vulnerable for security testing purposes"
    });
});

// Serve static files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚨 Vulnerable Web App running on http://localhost:${PORT}`);
    console.log(`📊 Available endpoints: http://localhost:${PORT}/api/endpoints`);
    console.log(`⚠️  WARNING: This application contains intentional vulnerabilities for testing purposes only!`);
});

module.exports = app;