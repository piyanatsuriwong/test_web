const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { downloadSQLmap } = require('./scripts/download-sqlmap');

class ProjectSetup {
    constructor() {
        this.projectRoot = __dirname;
    }

    async installDependencies() {
        console.log('📦 Installing Node.js dependencies...');
        try {
            execSync('npm install', { 
                stdio: 'inherit', 
                cwd: this.projectRoot 
            });
            console.log('✅ Dependencies installed successfully');
        } catch (error) {
            console.error('❌ Failed to install dependencies:', error.message);
            throw error;
        }
    }

    async setupSQLmap() {
        console.log('\n🔧 Setting up SQLmap...');
        
        const sqlmapPaths = [
            path.join(this.projectRoot, 'tools', 'sqlmap-master', 'sqlmap.py'),
            path.join(this.projectRoot, 'tools', 'sqlmap', 'sqlmap.py')
        ];

        const sqlmapExists = sqlmapPaths.some(p => fs.existsSync(p));

        if (!sqlmapExists) {
            console.log('📥 SQLmap not found, downloading...');
            try {
                await downloadSQLmap();
                console.log('✅ SQLmap setup completed');
            } catch (error) {
                console.log('⚠️ Failed to download SQLmap automatically');
                console.log('💡 Please install SQLmap manually:');
                console.log('   1. Download from: https://github.com/sqlmapproject/sqlmap');
                console.log('   2. Extract to: ./tools/sqlmap/');
                console.log('   3. Or install globally: pip install sqlmap');
            }
        } else {
            console.log('✅ SQLmap already installed');
        }
    }

    checkPythonInstallation() {
        console.log('\n🐍 Checking Python installation...');
        try {
            const pythonVersion = execSync('python --version', { encoding: 'utf8' });
            console.log(`✅ Python found: ${pythonVersion.trim()}`);
            return true;
        } catch (error) {
            try {
                const python3Version = execSync('python3 --version', { encoding: 'utf8' });
                console.log(`✅ Python3 found: ${python3Version.trim()}`);
                return true;
            } catch (error3) {
                console.log('❌ Python not found in PATH');
                console.log('💡 Please install Python from: https://www.python.org/downloads/');
                return false;
            }
        }
    }

    createDirectories() {
        console.log('\n📁 Creating project directories...');
        
        const directories = [
            'tools',
            'test-results',
            'configs',
            'logs'
        ];

        directories.forEach(dir => {
            const dirPath = path.join(this.projectRoot, dir);
            if (!fs.existsSync(dirPath)) {
                fs.mkdirSync(dirPath, { recursive: true });
                console.log(`  ✅ Created: ${dir}/`);
            } else {
                console.log(`  📁 Exists: ${dir}/`);
            }
        });
    }

    generateConfigFiles() {
        console.log('\n⚙️ Generating configuration files...');

        // SQLmap config
        const sqlmapConfig = {
            "batch": true,
            "level": 1,
            "risk": 1,
            "threads": 1,
            "timeout": 30,
            "retries": 3,
            "output-dir": "./test-results"
        };

        const configPath = path.join(this.projectRoot, 'configs', 'sqlmap-config.json');
        fs.writeFileSync(configPath, JSON.stringify(sqlmapConfig, null, 2));
        console.log(`  ✅ Created: ${configPath}`);

        // Test targets
        const testTargets = {
            "base_url": "http://localhost:3000",
            "endpoints": [
                {
                    "name": "user-lookup",
                    "url": "/api/user?id=1",
                    "method": "GET",
                    "vulnerability_type": "GET Parameter Injection"
                },
                {
                    "name": "login",
                    "url": "/api/login",
                    "method": "POST",
                    "data": "username=admin&password=test",
                    "vulnerability_type": "POST Parameter Injection"
                },
                {
                    "name": "search",
                    "url": "/api/search?q=test",
                    "method": "GET",
                    "vulnerability_type": "LIKE Clause Injection"
                },
                {
                    "name": "product",
                    "url": "/api/product?id=1",
                    "method": "GET",
                    "vulnerability_type": "Union-based Injection"
                },
                {
                    "name": "category",
                    "url": "/api/category?cat_id=1",
                    "method": "GET",
                    "vulnerability_type": "Error-based Injection"
                },
                {
                    "name": "profile",
                    "url": "/api/profile",
                    "method": "GET",
                    "headers": {"Cookie": "sessionId=1"},
                    "vulnerability_type": "Cookie Injection"
                }
            ]
        };

        const targetsPath = path.join(this.projectRoot, 'configs', 'test-targets.json');
        fs.writeFileSync(targetsPath, JSON.stringify(testTargets, null, 2));
        console.log(`  ✅ Created: ${targetsPath}`);
    }

    displayInstructions() {
        console.log('\n🎉 Setup completed successfully!');
        console.log('\n📋 Next Steps:');
        console.log('   1. Start the vulnerable web application:');
        console.log('      npm start');
        console.log('');
        console.log('   2. Open browser and go to:');
        console.log('      http://localhost:3000');
        console.log('');
        console.log('   3. Run security tests:');
        console.log('      npm run security-test          # Basic tests');
        console.log('      npm run security-test -- --advanced  # Advanced tests');
        console.log('');
        console.log('   4. Manual SQLmap testing:');
        console.log('      python tools/sqlmap-master/sqlmap.py -u "http://localhost:3000/api/user?id=1"');
        console.log('');
        console.log('⚠️  IMPORTANT SECURITY NOTICE:');
        console.log('   This application contains intentional vulnerabilities for testing purposes.');
        console.log('   Do NOT deploy this application to production or expose it to the internet!');
        console.log('');
        console.log('📁 Project Structure:');
        console.log('   ├── server.js              # Vulnerable web application');
        console.log('   ├── public/index.html      # Web interface for testing');
        console.log('   ├── scripts/               # Security testing scripts');
        console.log('   ├── tools/                 # SQLmap and other tools');
        console.log('   ├── test-results/          # Test outputs and reports');
        console.log('   └── configs/               # Configuration files');
    }

    async run() {
        console.log('🚀 Setting up Web Security Testing Environment\n');

        try {
            // Check prerequisites
            const pythonOk = this.checkPythonInstallation();
            if (!pythonOk) {
                console.log('\n❌ Setup incomplete due to missing Python');
                return;
            }

            // Create directories
            this.createDirectories();

            // Install dependencies
            await this.installDependencies();

            // Setup SQLmap
            await this.setupSQLmap();

            // Generate config files
            this.generateConfigFiles();

            // Display instructions
            this.displayInstructions();

        } catch (error) {
            console.error('\n❌ Setup failed:', error.message);
            console.log('\n💡 You can try running individual setup steps manually.');
        }
    }
}

if (require.main === module) {
    const setup = new ProjectSetup();
    setup.run();
}

module.exports = ProjectSetup;