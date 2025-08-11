const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs');

class CompleteSQLInjectionTester {
    constructor() {
        this.baseUrl = 'http://localhost:3000';
        this.sqlmapPath = this.findSQLmapPath();
        this.resultsDir = path.join(__dirname, 'complete-test-results');
        this.testResults = [];
        this.ensureResultsDir();
    }

    findSQLmapPath() {
        const possiblePaths = [
            path.join(__dirname, 'tools', 'sqlmap-master', 'sqlmap.py'),
            path.join(__dirname, 'tools', 'sqlmap', 'sqlmap.py'),
            'sqlmap.py'
        ];

        for (const sqlmapPath of possiblePaths) {
            if (fs.existsSync(sqlmapPath)) {
                return sqlmapPath;
            }
        }
        return 'sqlmap.py';
    }

    ensureResultsDir() {
        if (!fs.existsSync(this.resultsDir)) {
            fs.mkdirSync(this.resultsDir, { recursive: true });
        }
    }

    async checkPythonAndSQLmap() {
        console.log('🐍 Checking Python and SQLmap installation...\n');
        
        try {
            // Check Python
            const pythonVersion = await this.runCommand('python', ['--version']);
            console.log(`✅ Python: ${pythonVersion.stdout.trim()}`);
            
            // Check SQLmap
            const sqlmapVersion = await this.runCommand('python', [this.sqlmapPath, '--version']);
            console.log(`✅ SQLmap: ${sqlmapVersion.stdout.trim()}`);
            
            return true;
        } catch (error) {
            console.log('❌ Python or SQLmap not found');
            console.log('💡 Please install Python and SQLmap first');
            console.log('   1. Download Python: https://www.python.org/downloads/');
            console.log('   2. Run: node scripts/download-sqlmap.js');
            return false;
        }
    }

    async runCommand(command, args, options = {}) {
        return new Promise((resolve, reject) => {
            const child = spawn(command, args, { ...options, shell: true });
            
            let stdout = '';
            let stderr = '';
            
            child.stdout?.on('data', (data) => {
                stdout += data.toString();
            });
            
            child.stderr?.on('data', (data) => {
                stderr += data.toString();
            });
            
            child.on('close', (code) => {
                if (code === 0) {
                    resolve({ stdout, stderr, code });
                } else {
                    reject(new Error(`Command failed with code ${code}: ${stderr}`));
                }
            });
        });
    }

    async checkServerStatus() {
        try {
            const http = require('http');
            return new Promise((resolve) => {
                const req = http.get(this.baseUrl, (res) => {
                    resolve(true);
                });
                req.on('error', () => resolve(false));
                req.setTimeout(5000, () => {
                    req.destroy();
                    resolve(false);
                });
            });
        } catch (error) {
            return false;
        }
    }

    async runSQLmapTest(testName, args) {
        console.log(`\n🔍 Testing: ${testName}`);
        console.log(`📝 Command: python ${this.sqlmapPath} ${args.join(' ')}`);
        
        const startTime = Date.now();
        
        try {
            const result = await this.runCommand('python', [this.sqlmapPath, ...args], {
                timeout: 120000 // 2 minutes timeout
            });
            
            const duration = Date.now() - startTime;
            const vulnerable = this.analyzeResult(result.stdout);
            
            console.log(`⏱️  Duration: ${(duration/1000).toFixed(1)}s`);
            console.log(`📊 Result: ${vulnerable ? '🚨 VULNERABLE' : '✅ Not vulnerable'}`);
            
            // Save detailed results
            const outputFile = path.join(this.resultsDir, `${testName}-${Date.now()}.txt`);
            fs.writeFileSync(outputFile, `Command: python ${this.sqlmapPath} ${args.join(' ')}\n\nOutput:\n${result.stdout}\n\nError:\n${result.stderr}`);
            
            this.testResults.push({
                testName,
                vulnerable,
                duration,
                outputFile,
                success: true
            });
            
            return { success: true, vulnerable, duration };
            
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
            
            this.testResults.push({
                testName,
                vulnerable: false,
                error: error.message,
                success: false
            });
            
            return { success: false, error: error.message };
        }
    }

    analyzeResult(output) {
        const vulnerabilityIndicators = [
            'is vulnerable',
            'injectable',
            'sqlmap identified the following injection point',
            'Type: boolean-based blind',
            'Type: error-based',
            'Type: UNION query',
            'Type: time-based blind'
        ];
        
        return vulnerabilityIndicators.some(indicator => 
            output.toLowerCase().includes(indicator.toLowerCase())
        );
    }

    async runCompleteTest() {
        console.log('🚀 Starting Complete SQL Injection Testing Suite\n');
        console.log('=' .repeat(60));
        
        // Check prerequisites
        const pythonOk = await this.checkPythonAndSQLmap();
        if (!pythonOk) {
            return false;
        }
        
        // Check server
        console.log('\n📡 Checking server status...');
        const serverRunning = await this.checkServerStatus();
        if (!serverRunning) {
            console.log('❌ Server is not running at http://localhost:3000');
            console.log('💡 Please start the server first: npm start');
            return false;
        }
        console.log('✅ Server is running');
        
        // Define test cases
        const tests = [
            {
                name: 'get-parameter-basic',
                args: ['-u', `${this.baseUrl}/api/user?id=1`, '--batch', '--level=1']
            },
            {
                name: 'get-parameter-advanced',
                args: ['-u', `${this.baseUrl}/api/user?id=1`, '--batch', '--level=3', '--risk=2']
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
            },
            {
                name: 'category-error-injection',
                args: ['-u', `${this.baseUrl}/api/category?cat_id=1`, '--technique=E', '--batch']
            },
            {
                name: 'cookie-injection',
                args: ['-u', `${this.baseUrl}/api/profile`, '--cookie', 'sessionId=1*', '--level=2', '--batch']
            },
            {
                name: 'time-based-blind',
                args: ['-u', `${this.baseUrl}/api/user?id=1`, '--technique=T', '--time-sec=3', '--batch']
            }
        ];
        
        console.log(`\n🎯 Running ${tests.length} test cases...\n`);
        
        // Run tests
        for (const test of tests) {
            await this.runSQLmapTest(test.name, test.args);
            
            // Small delay between tests
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        // Generate report
        this.generateFinalReport();
        
        return true;
    }

    generateFinalReport() {
        console.log('\n' + '=' .repeat(60));
        console.log('📊 FINAL TEST REPORT');
        console.log('=' .repeat(60));
        
        const successfulTests = this.testResults.filter(r => r.success);
        const vulnerableTests = this.testResults.filter(r => r.vulnerable);
        const totalDuration = this.testResults.reduce((sum, r) => sum + (r.duration || 0), 0);
        
        console.log(`📈 Test Summary:`);
        console.log(`   Total Tests: ${this.testResults.length}`);
        console.log(`   Successful: ${successfulTests.length}`);
        console.log(`   Failed: ${this.testResults.length - successfulTests.length}`);
        console.log(`   Vulnerable: ${vulnerableTests.length}`);
        console.log(`   Total Duration: ${(totalDuration/1000).toFixed(1)}s`);
        
        console.log(`\n🚨 Vulnerability Summary:`);
        this.testResults.forEach((result, index) => {
            const status = result.vulnerable ? '🔴 VULNERABLE' : 
                          result.success ? '🟢 SECURE' : '⚫ ERROR';
            console.log(`   ${index + 1}. ${result.testName}: ${status}`);
        });
        
        console.log(`\n📁 Detailed Results:`);
        console.log(`   Results Directory: ${this.resultsDir}`);
        this.testResults.forEach(result => {
            if (result.outputFile) {
                console.log(`   - ${result.testName}: ${result.outputFile}`);
            }
        });
        
        // Generate HTML report
        this.generateHTMLReport();
        
        console.log(`\n🎉 Testing completed!`);
        console.log(`📊 HTML Report: ${path.join(this.resultsDir, 'report.html')}`);
        
        if (vulnerableTests.length === this.testResults.length) {
            console.log(`\n✅ Perfect! All endpoints are vulnerable as expected.`);
            console.log(`🎓 This confirms the testing environment is working correctly.`);
        } else {
            console.log(`\n⚠️  Some tests didn't detect vulnerabilities.`);
            console.log(`💡 This might indicate configuration issues or false negatives.`);
        }
    }

    generateHTMLReport() {
        const html = `
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SQL Injection Test Report</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; }
        .header h1 { margin: 0; font-size: 2em; }
        .header .subtitle { opacity: 0.9; margin-top: 10px; }
        .content { padding: 30px; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .summary-card { background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; border-left: 4px solid #007bff; }
        .summary-card.vulnerable { border-left-color: #dc3545; }
        .summary-card.secure { border-left-color: #28a745; }
        .summary-card h3 { margin: 0 0 10px 0; color: #333; }
        .summary-card .number { font-size: 2em; font-weight: bold; color: #007bff; }
        .vulnerable .number { color: #dc3545; }
        .secure .number { color: #28a745; }
        .test-results { margin-top: 30px; }
        .test-item { background: #f8f9fa; margin: 10px 0; padding: 20px; border-radius: 8px; border-left: 4px solid #007bff; }
        .test-item.vulnerable { border-left-color: #dc3545; background: #fff5f5; }
        .test-item.secure { border-left-color: #28a745; background: #f0fff4; }
        .test-item.error { border-left-color: #ffc107; background: #fffbf0; }
        .test-name { font-weight: bold; font-size: 1.1em; margin-bottom: 10px; }
        .test-status { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 0.9em; font-weight: bold; }
        .status-vulnerable { background: #dc3545; color: white; }
        .status-secure { background: #28a745; color: white; }
        .status-error { background: #ffc107; color: #333; }
        .test-details { margin-top: 10px; font-size: 0.9em; color: #666; }
        .timestamp { text-align: center; margin-top: 30px; color: #888; border-top: 1px solid #eee; padding-top: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔒 SQL Injection Test Report</h1>
            <div class="subtitle">Complete Security Assessment Results</div>
        </div>
        
        <div class="content">
            <div class="summary">
                <div class="summary-card">
                    <h3>Total Tests</h3>
                    <div class="number">${this.testResults.length}</div>
                </div>
                <div class="summary-card vulnerable">
                    <h3>Vulnerable</h3>
                    <div class="number">${this.testResults.filter(r => r.vulnerable).length}</div>
                </div>
                <div class="summary-card secure">
                    <h3>Secure</h3>
                    <div class="number">${this.testResults.filter(r => r.success && !r.vulnerable).length}</div>
                </div>
                <div class="summary-card">
                    <h3>Errors</h3>
                    <div class="number">${this.testResults.filter(r => !r.success).length}</div>
                </div>
            </div>
            
            <div class="test-results">
                <h2>📋 Test Results Details</h2>
                ${this.testResults.map((result, index) => `
                    <div class="test-item ${result.vulnerable ? 'vulnerable' : result.success ? 'secure' : 'error'}">
                        <div class="test-name">
                            ${index + 1}. ${result.testName.replace(/-/g, ' ').toUpperCase()}
                        </div>
                        <span class="test-status ${result.vulnerable ? 'status-vulnerable' : result.success ? 'status-secure' : 'status-error'}">
                            ${result.vulnerable ? '🚨 VULNERABLE' : result.success ? '✅ SECURE' : '❌ ERROR'}
                        </span>
                        <div class="test-details">
                            ${result.duration ? `⏱️ Duration: ${(result.duration/1000).toFixed(1)}s` : ''}
                            ${result.outputFile ? `<br>📄 Log: ${path.basename(result.outputFile)}` : ''}
                            ${result.error ? `<br>❌ Error: ${result.error}` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <div class="timestamp">
                Generated on ${new Date().toLocaleString('th-TH')} by Web Security Testing Tool
            </div>
        </div>
    </div>
</body>
</html>`;
        
        fs.writeFileSync(path.join(this.resultsDir, 'report.html'), html);
    }
}

async function main() {
    const tester = new CompleteSQLInjectionTester();
    await tester.runCompleteTest();
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = CompleteSQLInjectionTester;