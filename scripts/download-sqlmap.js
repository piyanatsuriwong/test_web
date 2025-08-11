const https = require('https');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const SQLMAP_URL = 'https://github.com/sqlmapproject/sqlmap/archive/refs/heads/master.zip';
const DOWNLOAD_PATH = path.join(__dirname, '..', 'tools', 'sqlmap-master.zip');
const EXTRACT_PATH = path.join(__dirname, '..', 'tools');

async function downloadSQLmap() {
    console.log('🔄 Downloading SQLmap...');
    
    // Create tools directory
    const toolsDir = path.dirname(DOWNLOAD_PATH);
    if (!fs.existsSync(toolsDir)) {
        fs.mkdirSync(toolsDir, { recursive: true });
    }
    
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(DOWNLOAD_PATH);
        
        https.get(SQLMAP_URL, (response) => {
            if (response.statusCode === 302 || response.statusCode === 301) {
                // Handle redirect
                https.get(response.headers.location, (redirectResponse) => {
                    redirectResponse.pipe(file);
                    
                    file.on('finish', () => {
                        file.close();
                        console.log('✅ SQLmap downloaded successfully');
                        extractSQLmap();
                        resolve();
                    });
                });
            } else {
                response.pipe(file);
                
                file.on('finish', () => {
                    file.close();
                    console.log('✅ SQLmap downloaded successfully');
                    extractSQLmap();
                    resolve();
                });
            }
        }).on('error', (error) => {
            fs.unlink(DOWNLOAD_PATH, () => {}); // Delete incomplete file
            reject(error);
        });
    });
}

function extractSQLmap() {
    console.log('📦 Extracting SQLmap...');
    
    try {
        // On Windows, try using PowerShell to extract
        if (process.platform === 'win32') {
            const command = `powershell -Command "Expand-Archive -Path '${DOWNLOAD_PATH}' -DestinationPath '${EXTRACT_PATH}' -Force"`;
            execSync(command, { stdio: 'inherit' });
        } else {
            // On Unix systems, use unzip
            execSync(`unzip -o "${DOWNLOAD_PATH}" -d "${EXTRACT_PATH}"`, { stdio: 'inherit' });
        }
        
        console.log('✅ SQLmap extracted successfully');
        console.log(`📁 SQLmap location: ${path.join(EXTRACT_PATH, 'sqlmap-master')}`);
        
        // Clean up zip file
        fs.unlinkSync(DOWNLOAD_PATH);
        
    } catch (error) {
        console.error('❌ Error extracting SQLmap:', error.message);
        console.log('💡 You can manually extract the zip file or install SQLmap separately');
    }
}

if (require.main === module) {
    downloadSQLmap().catch(console.error);
}

module.exports = { downloadSQLmap };