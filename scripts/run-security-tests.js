const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs');

class SecurityTester {
    constructor() {
        this.baseUrl = 'http://localhost:3000';
        this.sqlmapPath = this.findSQLmapPath();
        this.resultsDir = path.join(__dirname, '..', 'test-results');
        this.ensureResultsDir();
    }

    findSQLmapPath() {
        const possiblePaths = [
            path.join(__dirname, '..', 'tools', 'sqlmap-master', 'sqlmap.py'),
            path.join(__dirname, '..', 'tools', 'sqlmap', 'sqlmap.py'),
            'sqlmap.py', // If installed globally
            'python3 sqlmap.py',
            'python sqlmap.py'
        ];

        for (const sqlmapPath of possiblePaths) {
            if (fs.existsSync(sqlmapPath)) {
                return sqlmapPath;
            }
        }

        return 'sqlmap.py'; // Default fallback
    }

    ensureResultsDir() {
        if (!fs.existsSync(this.resultsDir)) {
            fs.mkdirSync(this.resultsDir, { recursive: true });
        }
    }

    async runSQLmapTest(testName, args) {
        console.log(`\n🔍 Running test: ${testName}`);
        console.log(`📝 Command: python ${this.sqlmapPath} ${args.join(' ')}\n`);

        return new Promise((resolve, reject) => {
            const outputFile = path.join(this.resultsDir, `${testName}-${Date.now()}.txt`);
            const logStream = fs.createWriteStream(outputFile);

            const sqlmap = spawn('python', [this.sqlmapPath, ...args], {
                stdio: ['pipe', 'pipe', 'pipe']
            });

            let output = '';
            let errorOutput = '';

            sqlmap.stdout.on('data', (data) => {
                const chunk = data.toString();
                output += chunk;
                logStream.write(chunk);
                process.stdout.write(chunk);
            });

            sqlmap.stderr.on('data', (data) => {
                const chunk = data.toString();
                errorOutput += chunk;
                logStream.write(`STDERR: ${chunk}`);
                process.stderr.write(chunk);
            });

            sqlmap.on('close', (code) => {
                logStream.end();
                console.log(`\n✅ Test "${testName}" completed with exit code: ${code}`);
                console.log(`📄 Results saved to: ${outputFile}\n`);
                
                resolve({
                    testName,
                    exitCode: code,
                    output,
                    errorOutput,
                    outputFile
                });
            });

            sqlmap.on('error', (error) => {
                logStream.end();
                console.error(`❌ Error running test "${testName}":`, error.message);
                reject(error);
            });
        });
    }

    async runBasicTests() {
        console.log('🚀 Starting Basic SQL Injection Tests\n');

        const tests = [
            {
                name: 'get-parameter-basic',
                args: ['-u', `${this.baseUrl}/api/user?id=1`, '--batch', '--level=1']
            },
            {
                name: 'post-parameter-login',
                args: ['-u', `${this.baseUrl}/api/login`, '--data', 'username=admin&password=test', '--batch']
            },
            {
                name: 'search-like-injection',
                args: ['-u', `${this.baseUrl}/api/search?q=test`, '--batch', '--level=2']
            },
            {
                name: 'product-union-injection',
                args: ['-u', `${this.baseUrl}/api/product?id=1`, '--technique=U', '--batch']
            }
        ];

        const results = [];
        for (const test of tests) {
            try {
                const result = await this.runSQLmapTest(test.name, test.args);
                results.push(result);
            } catch (error) {
                console.error(`Failed to run test ${test.name}:`, error.message);
                results.push({
                    testName: test.name,
                    error: error.message
                });
            }
        }

        return results;
    }

    async runAdvancedTests() {
        console.log('🔥 Starting Advanced SQL Injection Tests\n');

        const tests = [
            {
                name: 'comprehensive-scan',
                args: ['-u', `${this.baseUrl}/api/user?id=1`, '--level=3', '--risk=2', '--batch', '--dbs']
            },
            {
                name: 'error-based-injection',
                args: ['-u', `${this.baseUrl}/api/category?cat_id=1`, '--technique=E', '--batch']
            },
            {
                name: 'time-based-blind',
                args: ['-u', `${this.baseUrl}/api/user?id=1`, '--technique=T', '--time-sec=3', '--batch']
            },
            {
                name: 'cookie-injection',
                args: ['-u', `${this.baseUrl}/api/profile`, '--cookie', 'sessionId=1*', '--batch', '--level=2']
            }
        ];

        const results = [];
        for (const test of tests) {
            try {
                const result = await this.runSQLmapTest(test.name, test.args);
                results.push(result);
            } catch (error) {
                console.error(`Failed to run test ${test.name}:`, error.message);
                results.push({
                    testName: test.name,
                    error: error.message
                });
            }
        }

        return results;
    }

    async checkServerStatus() {
        return new Promise((resolve) => {
            const http = require('http');
            const req = http.get(this.baseUrl, (res) => {
                resolve(true);
            });
            
            req.on('error', () => {
                resolve(false);
            });
            
            req.setTimeout(5000, () => {
                req.destroy();
                resolve(false);
            });
        });
    }

    generateReport(results) {
        const reportPath = path.join(this.resultsDir, `security-report-${Date.now()}.md`);
        
        let report = `# Security Testing Report\n\n`;
        report += `**Date:** ${new Date().toLocaleString()}\n`;
        report += `**Target:** ${this.baseUrl}\n`;
        report += `**Total Tests:** ${results.length}\n\n`;

        report += `## Test Results Summary\n\n`;
        
        results.forEach((result, index) => {
            report += `### Test ${index + 1}: ${result.testName}\n`;
            report += `- **Exit Code:** ${result.exitCode || 'Error'}\n`;
            report += `- **Status:** ${result.exitCode === 0 ? '✅ Success' : '❌ Failed/Error'}\n`;
            
            if (result.error) {
                report += `- **Error:** ${result.error}\n`;
            }
            
            if (result.outputFile) {
                report += `- **Detailed Log:** ${result.outputFile}\n`;
            }
            
            report += `\n`;
        });

        report += `## Vulnerability Summary\n\n`;
        report += `Based on the SQLmap tests, the following endpoints were tested for SQL injection vulnerabilities:\n\n`;
        report += `1. GET Parameter Injection: \`/api/user?id=1\`\n`;
        report += `2. POST Parameter Injection: \`/api/login\`\n`;
        report += `3. LIKE Clause Injection: \`/api/search?q=test\`\n`;
        report += `4. Union-based Injection: \`/api/product?id=1\`\n`;
        report += `5. Error-based Injection: \`/api/category?cat_id=1\`\n`;
        report += `6. Cookie Injection: \`/api/profile\`\n\n`;

        report += `## Recommendations\n\n`;
        report += `1. **Use Parameterized Queries**: Replace direct string concatenation with prepared statements\n`;
        report += `2. **Input Validation**: Implement proper input validation and sanitization\n`;
        report += `3. **Error Handling**: Avoid exposing database errors to users\n`;
        report += `4. **Least Privilege**: Use database accounts with minimal required permissions\n`;
        report += `5. **Regular Testing**: Perform regular security assessments\n\n`;

        fs.writeFileSync(reportPath, report);
        console.log(`📊 Security report generated: ${reportPath}`);
        
        return reportPath;
    }
}

async function main() {
    const tester = new SecurityTester();
    
    console.log('🔍 Web Security Testing Tool with SQLmap\n');
    
    // Check if server is running
    console.log('📡 Checking server status...');
    const serverRunning = await tester.checkServerStatus();
    
    if (!serverRunning) {
        console.log('❌ Server is not running at http://localhost:3000');
        console.log('💡 Please start the server first: npm start');
        return;
    }
    
    console.log('✅ Server is running\n');
    
    const args = process.argv.slice(2);
    const runAdvanced = args.includes('--advanced') || args.includes('-a');
    
    let results = [];
    
    if (runAdvanced) {
        results = await tester.runAdvancedTests();
    } else {
        results = await tester.runBasicTests();
    }
    
    console.log('\n🏁 All tests completed!');
    
    // Generate report
    const reportPath = tester.generateReport(results);
    
    console.log('\n📋 Test Summary:');
    results.forEach(result => {
        const status = result.exitCode === 0 ? '✅' : '❌';
        console.log(`  ${status} ${result.testName}`);
    });
    
    console.log(`\n📊 Detailed report: ${reportPath}`);
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = SecurityTester;