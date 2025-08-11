# 🛡️ บทเรียน OWASP ZAP - เครื่องมือทดสอบความปลอดภัยเว็บแอปพลิเคชัน

## 🏁 บทที่ 1: รู้จักกับ OWASP ZAP

### 1.1 OWASP ZAP คืออะไร?

**OWASP Zed Attack Proxy (ZAP)** เป็นเครื่องมือ **web application security scanner** แบบ open source ที่ใช้สำหรับ:
- ตรวจหาช่องโหว่ในเว็บแอปพลิเคชันโดยอัตโนมัติ
- ทำหน้าที่เป็น intercepting proxy
- สแกนแบบ passive และ active
- รองรับการทดสอบ REST APIs และ GraphQL

### 1.2 คุณสมบัติหลัก

#### 🕷️ **Spider และ Crawler**
- Traditional Spider: ตามลิงก์ HTML
- Ajax Spider: สำหรับ Single Page Applications
- OpenAPI/Swagger Support

#### 🔍 **Scanning Capabilities**
- **Passive Scan**: วิเคราะห์ traffic โดยไม่ส่ง request เพิ่ม
- **Active Scan**: ส่ง attack payloads เพื่อหาช่องโหว่
- **Automated Scanning**: รันแบบ command line

#### 🌐 **Proxy Features**
- HTTP/HTTPS Proxy
- Request/Response Interceptor
- Request Modification
- SSL Certificate Management

### 1.3 ข้อดีของ ZAP

✅ **ฟรีและ Open Source**  
✅ **User-friendly GUI**  
✅ **Command Line Support**  
✅ **REST API**  
✅ **Active Community**  
✅ **Regular Updates**  
✅ **Cross-Platform**  

---

## 🛠️ บทที่ 2: การติดตั้งและตั้งค่า

### 2.1 การติดตั้ง OWASP ZAP

#### Windows:
```bash
# วิธีที่ 1: ดาวน์โหลดจาก Official Website
# https://www.zaproxy.org/download/

# วิธีที่ 2: ใช้ winget (Windows Package Manager)
winget install --id=ZAP.ZAP -e

# วิธีที่ 3: ใช้ Chocolatey
choco install zap
```

#### macOS:
```bash
# ใช้ Homebrew
brew install --cask owasp-zap

# หรือดาวน์โหลดจาก official website
```

#### Linux (Ubuntu/Debian):
```bash
# ติดตั้ง Java (จำเป็น)
sudo apt update
sudo apt install openjdk-11-jdk

# ดาวน์โหลดและติดตั้ง ZAP
wget https://github.com/zaproxy/zaproxy/releases/download/v2.12.0/ZAP_2_12_0_unix.sh
chmod +x ZAP_2_12_0_unix.sh
./ZAP_2_12_0_unix.sh
```

#### Docker (แนะนำสำหรับ CI/CD):
```bash
# Pull ZAP Docker image
docker pull softwaresecurityproject/zap-stable

# รัน ZAP ใน Docker container
docker run -u zap -p 8080:8080 -p 8090:8090 -i softwaresecurityproject/zap-stable zap-webswing.sh

# หรือใช้เป็น bash
docker run -it softwaresecurityproject/zap-stable bash
```

### 2.2 การตั้งค่าเบื้องต้น

#### การตั้งค่า Proxy
```bash
# เริ่ม ZAP ด้วย custom proxy port
./zap.sh -port 8081

# หรือใช้ Java
java -jar zap.jar -port 8081
```

#### การติดตั้ง Add-ons
```bash
# อัพเดท add-ons และติดตั้งเพิ่มเติม
./zap.sh -cmd -addonupdate -addoninstall wappalyzer -addoninstall pscanrulesBeta

# ดู add-on versions
./zap.sh -suppinfo
```

#### การตั้งค่า SSL Certificate
1. เปิด ZAP → Tools → Options → Dynamic SSL Certificates
2. Generate และ Save CA Certificate
3. Import CA Certificate ลงใน browser

---

## 🎯 บทที่ 3: การใช้งาน ZAP GUI

### 3.1 ส่วนประกอบหลักของ ZAP

#### **1. Sites Tree**
- แสดงโครงสร้างของเว็บไซต์ที่สแกน
- Organize ตาม domain และ path
- แสดง HTTP methods สำหรับแต่ละ endpoint

#### **2. Request/Response Tabs**
- แสดง HTTP requests และ responses
- สามารถแก้ไขและส่งใหม่ได้
- Support syntax highlighting

#### **3. Active Scan Tab**
- แสดงผลการ active scanning
- Progress และ status ของการสแกน
- จำนวน requests ที่ส่งไป

#### **4. Alerts Tab**
- แสดงช่องโหว่ที่พบ
- จัดเรียงตาม Risk Level
- รายละเอียดของแต่ละช่องโหว่

### 3.2 การใช้งานพื้นฐาน

#### การตั้งค่า Browser เป็น Proxy
```
Browser Proxy Settings:
HTTP Proxy: 127.0.0.1
Port: 8080 (default ZAP port)
HTTPS Proxy: 127.0.0.1  
Port: 8080
```

#### การเริ่มต้นสแกนเว็บไซต์
1. **เปิด ZAP และตั้งค่า Proxy**
2. **Browse เว็บไซต์เป้าหมาย** → ZAP จะบันทึก traffic
3. **คลิกขวาที่ site ใน Sites tree** → Attack → Active Scan
4. **กำหนด Scan Policy** (Default หรือกำหนดเอง)
5. **เริ่มการสแกน** → ดูผลใน Alerts tab

### 3.3 การใช้งาน Spider

#### Traditional Spider:
```
1. คลิกขวาที่ target site
2. เลือก Attack → Spider
3. กำหนด parameters:
   - Max Depth: ความลึกของการ crawl
   - Max Children: จำนวน URLs ที่จะ crawl
   - Max Duration: เวลาสูงสุดในการ spider
4. Start Spider
```

#### AJAX Spider:
```
1. คลิกขวาที่ target site  
2. เลือก Attack → AJAX Spider
3. กำหนด Browser (Firefox/Chrome)
4. กำหนด Max Duration
5. Start AJAX Spider
```

---

## 🔍 บทที่ 4: การใช้งาน Command Line

### 4.1 ZAP Command Line Options

#### การเริ่มต้น ZAP
```bash
# เริ่ม ZAP ใน GUI mode
./zap.sh

# เริ่ม ZAP ใน daemon mode (headless)
./zap.sh -daemon

# เริ่มด้วย session ใหม่
./zap.sh -newsession session_name

# เริ่มด้วย session ที่มีอยู่
./zap.sh -session session_name
```

#### การตั้งค่า Configuration
```bash
# กำหนด API key
./zap.sh -config api.key=12345

# กำหนด proxy port
./zap.sh -port 8081

# กำหนด directory สำหรับ session
./zap.sh -dir /path/to/zap/sessions
```

### 4.2 ZAP Baseline Scan

**ZAP Baseline Scan** เป็น script สำหรับการสแกนเบื้องต้นแบบอัตโนมัติ

#### การใช้งาน Baseline Scan:
```bash
# Basic baseline scan
./zap-baseline.py -t https://www.example.com

# Baseline scan with options
./zap-baseline.py -t https://www.example.com \
  -g gen.conf \
  -r testreport.html \
  -x testreport.xml
```

#### ตัวอย่างการใช้งานกับโปรเจค:
```bash
# Scan vulnerable app
./zap-baseline.py -t http://localhost:3000 \
  -r report.html \
  -x report.xml \
  -J report.json
```

### 4.3 ZAP Full Scan

**ZAP Full Scan** ทำการสแกนแบบครบถ้วน รวม active scanning

```bash
# Full scan basic
./zap-full-scan.py -t https://www.example.com

# Full scan with options
./zap-full-scan.py -t https://www.example.com \
  -g gen.conf \
  -r testreport.html \
  -x testreport.xml \
  -a \
  -j
```

#### Full Scan Options:
```bash
Usage: zap-full-scan.py -t <target> [options]
Options:
    -t target         # Target URL
    -c config_file    # Config file สำหรับ rules
    -u config_url     # URL ของ config file
    -g gen_file       # Generate default config file
    -m mins           # Minutes to spider (default: no limit)
    -r report_html    # HTML report output
    -w report_md      # Markdown report output  
    -x report_xml     # XML report output
    -J report_json    # JSON report output
    -a                # Include alpha rules
    -d                # Show debug messages
    -P                # Specify listen port
    -D                # Delay for passive scanning
    -j                # Use Ajax spider
    -l level          # Minimum level to show (PASS, IGNORE, INFO, WARN, FAIL)
    -n context_file   # Context file
    -s                # Short output format
    -T                # Max time to wait
    -U user           # Username for authenticated scans
    -z zap_options    # ZAP command line options
```

### 4.4 ZAPit - Quick Scanning

**ZAPit** เป็นเครื่องมือสำหรับการสแกนเร็ว:

```bash
# ZAPit basic scan
./zap.sh -cmd -zapit https://www.example.com/

# ZAPit with add-ons
./zap.sh -cmd -addoninstall pscanrulesBeta -zapit https://www.example.com/

# ZAPit in Docker
docker run -t zaproxy/zap-stable zap.sh -cmd -addoninstall pscanrulesBeta -zapit https://www.example.com/
```

---

## 🤖 บทที่ 5: การใช้งาน ZAP API

### 5.1 ZAP REST API

ZAP มี REST API ที่ครบถ้วนสำหรับการ automation

#### การเปิดใช้งาน API:
```bash
# เริ่ม ZAP daemon พร้อม API
./zap.sh -daemon -config api.key=changeMe

# หรือไม่ใส่ API key (ไม่แนะนำสำหรับ production)
./zap.sh -daemon -config api.disablekey=true
```

#### Basic API Calls:
```bash
# ดู version ของ ZAP
curl "http://localhost:8080/JSON/core/view/version/?apikey=changeMe"

# ดู alerts ทั้งหมด
curl "http://localhost:8080/JSON/core/view/alerts/?apikey=changeMe"

# เพิ่ม URL ใน Sites tree
curl "http://localhost:8080/JSON/core/action/accessUrl/?url=http://localhost:3000&apikey=changeMe"
```

### 5.2 การใช้ Python กับ ZAP API

#### ติดตั้ง ZAP Python Library:
```bash
pip install python-owasp-zap-v2.4
```

#### ตัวอย่าง Python Script:
```python
from zapv2 import ZAPv2
import time

# เชื่อมต่อกับ ZAP
zap = ZAPv2(apikey='changeMe', proxies={'http': 'http://127.0.0.1:8080', 'https': 'http://127.0.0.1:8080'})

# Target URL
target = 'http://localhost:3000'

# เข้าถึง URL
print('Accessing target {}'.format(target))
zap.urlopen(target)
time.sleep(2)

# Spider the target
print('Spidering target {}'.format(target))
scanid = zap.spider.scan(target)

while int(zap.spider.status(scanid)) < 100:
    print('Spider progress %: {}'.format(zap.spider.status(scanid)))
    time.sleep(1)

print('Spider completed')

# Active Scan
print('Active Scanning target {}'.format(target))
scanid = zap.ascan.scan(target)

while int(zap.ascan.status(scanid)) < 100:
    print('Scan progress %: {}'.format(zap.ascan.status(scanid)))
    time.sleep(5)

print('Active Scan completed')

# ดู Alerts
print('Alerts:')
alerts = zap.core.alerts()
for alert in alerts:
    print('Alert: {} - Risk: {} - URL: {}'.format(
        alert.get('alert'), 
        alert.get('risk'), 
        alert.get('url')
    ))

# Generate Report
with open('zap_report.html', 'w') as f:
    f.write(zap.core.htmlreport())

print('Report saved to zap_report.html')
```

### 5.3 การใช้ JavaScript กับ ZAP API

```javascript
const axios = require('axios');

class ZAPScanner {
    constructor(apiKey = 'changeMe', baseURL = 'http://localhost:8080') {
        this.apiKey = apiKey;
        this.baseURL = baseURL;
    }

    async makeRequest(endpoint) {
        try {
            const response = await axios.get(`${this.baseURL}${endpoint}&apikey=${this.apiKey}`);
            return response.data;
        } catch (error) {
            console.error('API request failed:', error.message);
            throw error;
        }
    }

    async accessUrl(url) {
        const endpoint = `/JSON/core/action/accessUrl/?url=${encodeURIComponent(url)}`;
        return await this.makeRequest(endpoint);
    }

    async startSpider(url) {
        const endpoint = `/JSON/spider/action/scan/?url=${encodeURIComponent(url)}`;
        const result = await this.makeRequest(endpoint);
        return result.scan;
    }

    async getSpiderStatus(scanId) {
        const endpoint = `/JSON/spider/view/status/?scanId=${scanId}`;
        const result = await this.makeRequest(endpoint);
        return parseInt(result.status);
    }

    async startActiveScan(url) {
        const endpoint = `/JSON/ascan/action/scan/?url=${encodeURIComponent(url)}`;
        const result = await this.makeRequest(endpoint);
        return result.scan;
    }

    async getActiveScanStatus(scanId) {
        const endpoint = `/JSON/ascan/view/status/?scanId=${scanId}`;
        const result = await this.makeRequest(endpoint);
        return parseInt(result.status);
    }

    async getAlerts() {
        const endpoint = `/JSON/core/view/alerts/`;
        const result = await this.makeRequest(endpoint);
        return result.alerts;
    }

    async generateReport() {
        const endpoint = `/OTHER/core/other/htmlreport/`;
        return await this.makeRequest(endpoint);
    }
}

// การใช้งาน
async function scanWebsite() {
    const scanner = new ZAPScanner();
    const target = 'http://localhost:3000';

    try {
        // Access URL
        console.log('Accessing target:', target);
        await scanner.accessUrl(target);

        // Start Spider
        console.log('Starting spider...');
        const spiderScanId = await scanner.startSpider(target);

        // Wait for spider to complete
        let spiderStatus;
        do {
            spiderStatus = await scanner.getSpiderStatus(spiderScanId);
            console.log(`Spider progress: ${spiderStatus}%`);
            await new Promise(resolve => setTimeout(resolve, 2000));
        } while (spiderStatus < 100);

        console.log('Spider completed');

        // Start Active Scan
        console.log('Starting active scan...');
        const activeScanId = await scanner.startActiveScan(target);

        // Wait for active scan to complete
        let activeScanStatus;
        do {
            activeScanStatus = await scanner.getActiveScanStatus(activeScanId);
            console.log(`Active scan progress: ${activeScanStatus}%`);
            await new Promise(resolve => setTimeout(resolve, 5000));
        } while (activeScanStatus < 100);

        console.log('Active scan completed');

        // Get alerts
        const alerts = await scanner.getAlerts();
        console.log(`Found ${alerts.length} alerts:`);
        
        alerts.forEach(alert => {
            console.log(`- ${alert.alert} (${alert.risk}) - ${alert.url}`);
        });

    } catch (error) {
        console.error('Scan failed:', error.message);
    }
}

// รันการสแกน
scanWebsite();
```

---

## 🔧 บทที่ 6: การใช้งานขั้นสูง

### 6.1 การใช้งาน Context

**Context** ใน ZAP ใช้สำหรับกำหนดขอบเขตการสแกนและการ authentication

#### การสร้าง Context:
```bash
# สร้าง context ผ่าน API
curl "http://localhost:8080/JSON/context/action/newContext/?contextName=MyApp&apikey=changeMe"

# เพิ่ม URL ใน context
curl "http://localhost:8080/JSON/context/action/includeInContext/?contextName=MyApp&regex=http://localhost:3000.*&apikey=changeMe"
```

#### การตั้งค่า Authentication:
```python
from zapv2 import ZAPv2

zap = ZAPv2(apikey='changeMe')

# สร้าง context
context_name = 'TestApp'
zap.context.new_context(context_name)

# เพิ่ม URL ใน context
zap.context.include_in_context(context_name, 'http://localhost:3000.*')

# ตั้งค่า form-based authentication
login_url = 'http://localhost:3000/api/login'
username_param = 'username'
password_param = 'password'
login_body = 'username=admin&password=admin123'

zap.authentication.set_authentication_method(
    contextid=1,
    authmethodname='formBasedAuthentication',
    authmethodconfigparams=f'loginUrl={login_url}&loginRequestData={login_body}'
)

# สร้าง user
zap.users.new_user(contextid=1, name='testuser')
zap.users.set_authentication_credentials(
    contextid=1, 
    userid=0, 
    authcredentialsconfigparams=f'{username_param}=admin&{password_param}=admin123'
)

zap.users.set_user_enabled(contextid=1, userid=0, enabled=True)
```

### 6.2 การใช้งาน Scripts

ZAP รองรับ scripting ในหลายภาษา:

#### การเพิ่ม Script ผ่าน Command Line:
```bash
./zap.sh -config script.scripts.name="Custom Script" \
         -config script.scripts.engine="Mozilla Zest" \
         -config script.scripts.type=proxy \
         -config script.scripts.enabled=true \
         -config script.scripts.file="/path/to/script.zst"
```

#### ตัวอย่าง JavaScript Script สำหรับ Passive Scanning:
```javascript
// Passive scan script to detect custom vulnerabilities

function scan(ps, msg, src) {
    var body = msg.getResponseBody().toString();
    var url = msg.getRequestHeader().getURI().toString();
    
    // ตรวจหา sensitive information ใน response
    if (body.includes('password') || body.includes('secret') || body.includes('api_key')) {
        ps.raiseAlert(
            2, // Risk Level (0=Info, 1=Low, 2=Medium, 3=High)
            2, // Confidence (0=False Positive, 1=Low, 2=Medium, 3=High, 4=Confirmed)
            'Sensitive Information Disclosure', // Alert name
            'Response contains sensitive keywords that might indicate information disclosure', // Description
            url, // URL
            '', // Parameter
            '', // Attack
            'Found sensitive keywords in response', // Other info
            'Review response and remove sensitive information', // Solution
            '', // Reference
            200, // CWE ID
            13, // WASC ID
            msg // HTTP Message
        );
    }
}
```

### 6.3 การใช้งาน Add-ons

#### การติดตั้ง Add-ons:
```bash
# ดู add-ons ที่มี
./zap.sh -cmd -addonlist

# ติดตั้ง add-on
./zap.sh -cmd -addoninstall wappalyzer

# อัพเดท add-ons
./zap.sh -cmd -addonupdate

# ถอนการติดตั้ง add-on
./zap.sh -cmd -addonuninstall jxbrowser
```

#### Add-ons ที่แนะนำ:
- **wappalyzer**: ตรวจจับเทคโนโลยีที่ใช้
- **pscanrulesBeta**: passive scan rules เพิ่มเติม  
- **ascanrulesAlpha**: active scan rules แบบ alpha
- **openapi**: รองรับ OpenAPI/Swagger
- **soap**: สำหรับทดสอบ SOAP services
- **websocket**: สำหรับทดสอบ WebSocket

---

## 🐳 บทที่ 7: การใช้งาน ZAP กับ Docker

### 7.1 ZAP Docker Images

OWASP ZAP มี Docker images หลายประเภท:

#### **Official Images:**
```bash
# Stable version
docker pull softwaresecurityproject/zap-stable

# Weekly development version  
docker pull softwaresecurityproject/zap-weekly

# GitHub Container Registry
docker pull ghcr.io/zaproxy/zaproxy:stable
docker pull ghcr.io/zaproxy/zaproxy:weekly
```

### 7.2 การใช้งาน ZAP Webswing

**Webswing** ช่วยให้ใช้ ZAP GUI ผ่าน web browser:

```bash
# เริ่ม ZAP Webswing (stable)
docker run -u zap -p 8080:8080 -p 8090:8090 -i ghcr.io/zaproxy/zaproxy:stable zap-webswing.sh

# เริ่ม ZAP Webswing (weekly)
docker run -u zap -p 8080:8080 -p 8090:8090 -i ghcr.io/zaproxy/zaproxy:weekly zap-webswing.sh
```

เปิดเบราว์เซอร์ไปที่: `http://localhost:8080`

### 7.3 การใช้งาน ZAP Scripts ใน Docker

#### Baseline Scan:
```bash
# Basic baseline scan
docker run -v $(pwd):/zap/wrk/:rw -t softwaresecurityproject/zap-stable \
  zap-baseline.py -t http://localhost:3000 -r report.html

# Baseline scan with custom rules
docker run -v $(pwd):/zap/wrk/:rw -t softwaresecurityproject/zap-stable \
  zap-baseline.py -t http://localhost:3000 -c rules.conf -r report.html
```

#### Full Scan:
```bash
# Full scan with JSON report
docker run -v $(pwd):/zap/wrk/:rw -t softwaresecurityproject/zap-stable \
  zap-full-scan.py -t http://localhost:3000 -J report.json -a
```

### 7.4 การสร้าง Custom ZAP Docker Image

#### Dockerfile สำหรับเพิ่ม Chrome:
```dockerfile
FROM --platform=linux/amd64 softwaresecurityproject/zap-stable:latest

USER root

# ติดตั้ง Google Chrome
RUN apt-get update && \
    wget -q https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb && \
    apt-get install -y ./google-chrome-stable_current_amd64.deb && \
    rm -rf /var/lib/apt/lists/*

USER zap
```

#### Build และใช้งาน:
```bash
# Build custom image
docker build -t zap-with-chrome .

# ใช้งาน custom image
docker run -u zap -p 8080:8080 -p 8090:8090 -i zap-with-chrome zap-webswing.sh
```

---

## 🔄 บทที่ 8: การใช้งานใน CI/CD Pipeline

### 8.1 การใช้งานใน GitHub Actions

#### Workflow สำหรับ ZAP Baseline Scan:
```yaml
name: ZAP Security Scan

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  zap_scan:
    runs-on: ubuntu-latest
    name: Security Scan
    
    steps:
      - name: Checkout
        uses: actions/checkout@v3
        
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm install
        
      - name: Start application
        run: |
          npm start &
          sleep 30
          
      - name: ZAP Baseline Scan
        uses: zaproxy/action-baseline@v0.7.0
        with:
          token: ${{ secrets.GITHUB_TOKEN }}
          target: 'http://localhost:3000'
          rules_file_name: '.zap/rules.tsv'
          cmd_options: '-a'
          
      - name: Upload ZAP Report
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: zap-report
          path: report_html.html
```

#### การสร้าง Rules File (`.zap/rules.tsv`):
```tsv
# ZAP Baseline Scan Rules
# Format: ID	ACTION	DESCRIPTION
10010	IGNORE	Cookie No HttpOnly Flag
10011	IGNORE	Cookie Without Secure Flag  
10015	WARN	Incomplete or No Cache-control
10020	WARN	X-Frame-Options Header Scanner
10021	WARN	X-Content-Type-Options Header Missing
10023	INFO	Information Disclosure - Debug Error Messages
10098	IGNORE	Cross-Domain Misconfiguration
```

### 8.2 การใช้งานใน GitLab CI

#### `.gitlab-ci.yml`:
```yaml
stages:
  - test
  - security

variables:
  ZAP_VERSION: "stable"

security_scan:
  stage: security
  image: softwaresecurityproject/zap-$ZAP_VERSION
  
  services:
    - name: node:18
      alias: app
      
  before_script:
    - cd app && npm install && npm start &
    - sleep 30
    
  script:
    - zap-baseline.py -t http://app:3000 -r zap_report.html -x zap_report.xml
    
  artifacts:
    when: always
    reports:
      junit: zap_report.xml
    paths:
      - zap_report.html
      - zap_report.xml
      
  only:
    - merge_requests
    - main
```

### 8.3 การใช้งานใน Jenkins

#### Jenkinsfile:
```groovy
pipeline {
    agent any
    
    stages {
        stage('Build') {
            steps {
                script {
                    // Build application
                    sh 'npm install'
                }
            }
        }
        
        stage('Deploy to Test') {
            steps {
                script {
                    // Start application
                    sh 'npm start &'
                    sh 'sleep 30'
                }
            }
        }
        
        stage('Security Scan') {
            steps {
                script {
                    // Run ZAP scan
                    sh '''
                        docker run -v $(pwd):/zap/wrk/:rw -t softwaresecurityproject/zap-stable \
                        zap-baseline.py -t http://localhost:3000 -r zap_report.html -x zap_report.xml
                    '''
                }
            }
        }
    }
    
    post {
        always {
            // Archive reports
            archiveArtifacts artifacts: 'zap_report.*', allowEmptyArchive: true
            
            // Publish HTML report
            publishHTML([
                allowMissing: false,
                alwaysLinkToLastBuild: true,
                keepAll: true,
                reportDir: '.',
                reportFiles: 'zap_report.html',
                reportName: 'ZAP Security Report'
            ])
        }
    }
}
```

---

## 📊 บทที่ 9: การวิเคราะห์ผลและการรายงาน

### 9.1 การอ่านและเข้าใจ Alerts

#### Risk Levels:
- **🔴 High**: ช่องโหว่ที่อันตรายมาก ต้องแก้ไขทันที
- **🟠 Medium**: ช่องโหว่ที่มีความเสี่ยงปานกลาง
- **🟡 Low**: ช่องโหว่ที่มีความเสี่ยงต่ำ
- **🔵 Informational**: ข้อมูลทั่วไป ไม่ใช่ช่องโหว่

#### Confidence Levels:
- **Confirmed**: ยืนยันแล้วว่าเป็นช่องโหว่จริง
- **High**: มั่นใจสูงว่าเป็นช่องโหว่
- **Medium**: มั่นใจปานกลาง
- **Low**: มั่นใจต่ำ อาจเป็น false positive

### 9.2 ประเภทช่องโหว่ที่ ZAP ตรวจพบได้

#### **SQL Injection**
```
Alert: SQL Injection
Risk: High
Confidence: Medium
Description: SQL injection may be possible
Solution: Use parameterized queries
```

#### **Cross-Site Scripting (XSS)**
```
Alert: Cross Site Scripting (Reflected)
Risk: High  
Confidence: Medium
Description: User input is reflected in the response
Solution: Encode output and validate input
```

#### **Security Headers Missing**
```
Alert: X-Frame-Options Header Not Set
Risk: Medium
Confidence: Medium  
Description: X-Frame-Options header is not included
Solution: Set X-Frame-Options header
```

### 9.3 การสร้างรายงาน

#### HTML Report:
```python
from zapv2 import ZAPv2

zap = ZAPv2(apikey='changeMe')

# Generate HTML report
html_report = zap.core.htmlreport()
with open('security_report.html', 'w') as f:
    f.write(html_report)
```

#### XML Report:
```python
# Generate XML report
xml_report = zap.core.xmlreport()
with open('security_report.xml', 'w') as f:
    f.write(xml_report)
```

#### Custom JSON Report:
```python
import json

# Get all alerts
alerts = zap.core.alerts()

# Create custom report structure
report = {
    'scan_date': datetime.now().isoformat(),
    'target': 'http://localhost:3000',
    'total_alerts': len(alerts),
    'risk_summary': {
        'high': len([a for a in alerts if a['risk'] == 'High']),
        'medium': len([a for a in alerts if a['risk'] == 'Medium']), 
        'low': len([a for a in alerts if a['risk'] == 'Low']),
        'informational': len([a for a in alerts if a['risk'] == 'Informational'])
    },
    'alerts': alerts
}

# Save JSON report
with open('security_report.json', 'w') as f:
    json.dump(report, f, indent=2)
```

---

## 🛡️ บทที่ 10: การใช้งานกับโปรเจคจริง

### 10.1 การทดสอบกับ Vulnerable App

ใช้โปรเจค test_web ที่เราสร้างไว้:

#### การตั้งค่า ZAP สำหรับทดสอบ:
```bash
# 1. เริ่ม vulnerable app
cd D:\mobile\test_web
npm start

# 2. เริ่ม ZAP daemon
./zap.sh -daemon -config api.key=changeMe -port 8080

# 3. ทดสอบการเชื่อมต่อ
curl "http://localhost:8080/JSON/core/view/version/?apikey=changeMe"
```

#### Python Script สำหรับทดสอบ:
```python
#!/usr/bin/env python3

from zapv2 import ZAPv2
import time
import json

class ZAPWebAppTester:
    def __init__(self, target_url='http://localhost:3000', api_key='changeMe'):
        self.target_url = target_url
        self.zap = ZAPv2(apikey=api_key, proxies={
            'http': 'http://127.0.0.1:8080',
            'https': 'http://127.0.0.1:8080'
        })
        
    def test_connectivity(self):
        """ทดสอบการเชื่อมต่อกับ ZAP"""
        try:
            version = self.zap.core.version
            print(f'✅ Connected to ZAP version: {version}')
            return True
        except Exception as e:
            print(f'❌ Failed to connect to ZAP: {e}')
            return False
    
    def access_application(self):
        """เข้าถึงแอปพลิเคชันเป้าหมาย"""
        print(f'🌐 Accessing target: {self.target_url}')
        
        # เข้าถึง URL หลัก
        self.zap.urlopen(self.target_url)
        
        # เข้าถึง endpoints ต่างๆ
        endpoints = [
            '/api/endpoints',
            '/api/user?id=1',
            '/api/search?q=test',
            '/api/product?id=1'
        ]
        
        for endpoint in endpoints:
            full_url = self.target_url + endpoint
            print(f'  📍 Accessing: {endpoint}')
            self.zap.urlopen(full_url)
            time.sleep(1)
    
    def run_spider(self):
        """รัน Spider เพื่อค้นหา URLs"""
        print(f'🕷️ Starting spider scan...')
        
        spider_scan_id = self.zap.spider.scan(self.target_url)
        
        while int(self.zap.spider.status(spider_scan_id)) < 100:
            progress = self.zap.spider.status(spider_scan_id)
            print(f'   Spider progress: {progress}%')
            time.sleep(2)
        
        print('✅ Spider scan completed')
        
        # แสดง URLs ที่พบ
        urls = self.zap.spider.results(spider_scan_id)
        print(f'   Found {len(urls)} URLs')
        
        return urls
    
    def run_passive_scan(self):
        """รอให้ Passive scan เสร็จ"""
        print('📊 Running passive scan...')
        
        while int(self.zap.pscan.records_to_scan) > 0:
            records = self.zap.pscan.records_to_scan
            print(f'   Passive scan records remaining: {records}')
            time.sleep(2)
        
        print('✅ Passive scan completed')
    
    def run_active_scan(self):
        """รัน Active scan"""
        print('🎯 Starting active scan...')
        
        active_scan_id = self.zap.ascan.scan(self.target_url)
        
        while int(self.zap.ascan.status(active_scan_id)) < 100:
            progress = self.zap.ascan.status(active_scan_id)
            print(f'   Active scan progress: {progress}%')
            time.sleep(5)
        
        print('✅ Active scan completed')
    
    def analyze_results(self):
        """วิเคราะห์ผลการสแกน"""
        print('📋 Analyzing scan results...')
        
        # ดึง alerts ทั้งหมด
        alerts = self.zap.core.alerts()
        
        # จัดกลุ่มตาม Risk Level
        risk_summary = {}
        for alert in alerts:
            risk = alert['risk']
            if risk not in risk_summary:
                risk_summary[risk] = []
            risk_summary[risk].append(alert)
        
        # แสดงสรุปผล
        print(f'\n📊 Scan Results Summary:')
        print(f'   Total Alerts: {len(alerts)}')
        
        for risk_level in ['High', 'Medium', 'Low', 'Informational']:
            count = len(risk_summary.get(risk_level, []))
            if count > 0:
                icon = {'High': '🔴', 'Medium': '🟠', 'Low': '🟡', 'Informational': '🔵'}[risk_level]
                print(f'   {icon} {risk_level}: {count}')
        
        # แสดงรายละเอียด High risk alerts
        high_risk_alerts = risk_summary.get('High', [])
        if high_risk_alerts:
            print(f'\n🚨 High Risk Vulnerabilities:')
            for alert in high_risk_alerts:
                print(f'   • {alert["alert"]} - {alert["url"]}')
        
        return alerts
    
    def generate_reports(self, alerts):
        """สร้างรายงาน"""
        print('📄 Generating reports...')
        
        # HTML Report
        html_report = self.zap.core.htmlreport()
        with open('zap_security_report.html', 'w', encoding='utf-8') as f:
            f.write(html_report)
        print('   ✅ HTML report saved: zap_security_report.html')
        
        # JSON Report
        report_data = {
            'scan_info': {
                'target': self.target_url,
                'scan_date': time.strftime('%Y-%m-%d %H:%M:%S'),
                'zap_version': self.zap.core.version
            },
            'summary': {
                'total_alerts': len(alerts),
                'high_risk': len([a for a in alerts if a['risk'] == 'High']),
                'medium_risk': len([a for a in alerts if a['risk'] == 'Medium']),
                'low_risk': len([a for a in alerts if a['risk'] == 'Low']),
                'informational': len([a for a in alerts if a['risk'] == 'Informational'])
            },
            'alerts': alerts
        }
        
        with open('zap_security_report.json', 'w', encoding='utf-8') as f:
            json.dump(report_data, f, indent=2, ensure_ascii=False)
        print('   ✅ JSON report saved: zap_security_report.json')
    
    def run_full_scan(self):
        """รันการสแกนแบบเต็มรูปแบบ"""
        print('🚀 Starting comprehensive security scan...\n')
        
        # 1. ทดสอบการเชื่อมต่อ
        if not self.test_connectivity():
            return False
        
        # 2. เข้าถึงแอปพลิเคชัน
        self.access_application()
        
        # 3. รัน Spider
        urls = self.run_spider()
        
        # 4. รอ Passive scan
        self.run_passive_scan()
        
        # 5. รัน Active scan
        self.run_active_scan()
        
        # 6. วิเคราะห์ผล
        alerts = self.analyze_results()
        
        # 7. สร้างรายงาน
        self.generate_reports(alerts)
        
        print('\n🎉 Security scan completed successfully!')
        return True

# การใช้งาน
if __name__ == '__main__':
    tester = ZAPWebAppTester()
    tester.run_full_scan()
```

### 10.2 การทดสอบ API

#### Script สำหรับทดสอบ REST API:
```python
class ZAPAPITester(ZAPWebAppTester):
    def __init__(self, target_url='http://localhost:3000', api_key='changeMe'):
        super().__init__(target_url, api_key)
        
    def test_api_endpoints(self):
        """ทดสอบ API endpoints โดยเฉพาะ"""
        print('🔌 Testing API endpoints...')
        
        # กำหนด API endpoints และ payloads
        api_tests = [
            {
                'endpoint': '/api/user',
                'method': 'GET',
                'params': {'id': '1'},
                'payloads': ['1\'', '1 OR 1=1', '1 UNION SELECT 1,2,3,4']
            },
            {
                'endpoint': '/api/login',
                'method': 'POST',
                'data': {'username': 'admin', 'password': 'test'},
                'payloads': {
                    'username': ['admin\'', 'admin\' OR \'1\'=\'1\' --'],
                    'password': ['test\'', '\' OR \'1\'=\'1\' --']
                }
            },
            {
                'endpoint': '/api/search',
                'method': 'GET', 
                'params': {'q': 'test'},
                'payloads': ['test\'', 'test\' OR \'1\'=\'1', 'test%\' OR \'1\'=\'1']
            }
        ]
        
        for test in api_tests:
            self.test_single_api_endpoint(test)
    
    def test_single_api_endpoint(self, test_config):
        """ทดสอบ API endpoint เดียว"""
        endpoint = test_config['endpoint']
        method = test_config['method']
        
        print(f'  🎯 Testing {method} {endpoint}')
        
        if method == 'GET' and 'payloads' in test_config:
            # ทดสอบ GET parameters
            base_params = test_config.get('params', {})
            for payload in test_config['payloads']:
                for param_name in base_params:
                    # แทนที่ parameter value ด้วย payload
                    test_params = base_params.copy()
                    test_params[param_name] = payload
                    
                    # สร้าง URL พร้อม parameters
                    param_string = '&'.join([f'{k}={v}' for k, v in test_params.items()])
                    test_url = f'{self.target_url}{endpoint}?{param_string}'
                    
                    print(f'    🔍 Testing payload: {payload}')
                    self.zap.urlopen(test_url)
                    time.sleep(0.5)
        
        elif method == 'POST' and 'payloads' in test_config:
            # ทดสอบ POST data
            base_data = test_config.get('data', {})
            payloads = test_config['payloads']
            
            for param_name, param_payloads in payloads.items():
                for payload in param_payloads:
                    # แทนที่ parameter value ด้วย payload
                    test_data = base_data.copy()
                    test_data[param_name] = payload
                    
                    print(f'    🔍 Testing {param_name} with payload: {payload}')
                    
                    # ส่ง POST request ผ่าน ZAP
                    self.send_post_request(endpoint, test_data)
                    time.sleep(0.5)
    
    def send_post_request(self, endpoint, data):
        """ส่ง POST request ผ่าน ZAP"""
        import urllib.parse
        
        # แปลง data เป็น form-encoded string
        post_data = urllib.parse.urlencode(data)
        
        # ส่ง request ผ่าน ZAP API
        try:
            self.zap.core.send_request(
                request=f'''POST {endpoint} HTTP/1.1\r
Host: localhost:3000\r
Content-Type: application/x-www-form-urlencoded\r
Content-Length: {len(post_data)}\r
\r
{post_data}''',
                followredirects=True
            )
        except Exception as e:
            print(f'    ⚠️ Error sending POST request: {e}')

# การใช้งาน API Tester
def test_apis():
    api_tester = ZAPAPITester()
    
    if api_tester.test_connectivity():
        api_tester.access_application()
        api_tester.test_api_endpoints()
        api_tester.run_passive_scan()
        
        alerts = api_tester.analyze_results()
        api_tester.generate_reports(alerts)

if __name__ == '__main__':
    test_apis()
```

---

## 🎓 บทที่ 11: Best Practices และ Tips

### 11.1 การเตรียมความพร้อมก่อนสแกน

#### 1. การกำหนด Scope:
```python
# กำหนด URLs ที่ต้องการสแกน
include_urls = [
    'http://localhost:3000/api/.*',
    'http://localhost:3000/admin/.*'
]

# กำหนด URLs ที่ไม่ต้องการสแกน  
exclude_urls = [
    'http://localhost:3000/logout',
    'http://localhost:3000/api/status'
]

for url in include_urls:
    zap.context.include_in_context('TestApp', url)
    
for url in exclude_urls:
    zap.context.exclude_from_context('TestApp', url)
```

#### 2. การตั้งค่า Session Management:
```python
# ตั้งค่า cookies
zap.httpsessions.create_empty_session('TestApp', 'session1')
zap.httpsessions.set_session_token_value('TestApp', 'session1', 'JSESSIONID', 'abc123')
zap.httpsessions.set_active_session('TestApp', 'session1')
```

### 11.2 การปรับแต่ง Scan Policies

#### การสร้าง Custom Scan Policy:
```python
# สร้าง scan policy ใหม่
policy_name = 'Custom API Policy'
zap.ascan.add_scan_policy(policy_name)

# ปิด rules ที่ไม่เกี่ยวข้อง
unnecessary_rules = [
    '40012',  # Cross Site Scripting (Reflected) 
    '40014',  # Cross Site Scripting (Persistent)
    '40016',  # Cross Site Scripting (Persistent) - Prime
    '40017'   # Cross Site Scripting (Persistent) - Spider
]

for rule_id in unnecessary_rules:
    zap.ascan.set_policy_attack_strength(policy_name, rule_id, 'OFF')

# เพิ่มความแรงในการทดสอบ SQL Injection
sql_injection_rules = [
    '40018',  # SQL Injection
    '40019',  # SQL Injection - MySQL
    '40020',  # SQL Injection - Hypersonic SQL
    '40021'   # SQL Injection - Oracle
]

for rule_id in sql_injection_rules:
    zap.ascan.set_policy_attack_strength(policy_name, rule_id, 'HIGH')
```

### 11.3 การจัดการ False Positives

#### การปรับแต่ง Alert Filters:
```python
# สร้าง context alert filter เพื่อลด false positive
def create_alert_filters():
    # ไม่สนใจ informational alerts สำหรับ static files
    zap.alertFilter.add_global_alert_filter(
        ruleid='10015',  # Incomplete or No Cache-control and Pragma HTTP Header Set
        newlevel='INFO',
        url='.*\\.(css|js|png|jpg|gif|ico)$',
        enabled=True
    )
    
    # ไม่สนใจ X-Frame-Options สำหรับ API endpoints
    zap.alertFilter.add_global_alert_filter(
        ruleid='10020',  # X-Frame-Options Header Not Set
        newlevel='INFO', 
        url='.*/api/.*',
        enabled=True
    )

create_alert_filters()
```

### 11.4 Performance Optimization

#### การปรับแต่งการสแกนให้เร็วขึ้น:
```python
# ปรับแต่ง spider settings
zap.spider.set_option_max_depth(5)  # จำกัดความลึก
zap.spider.set_option_max_children(100)  # จำกัดจำนวน URLs
zap.spider.set_option_max_duration(10)  # จำกัดเวลา (นาที)

# ปรับแต่ง active scan settings  
zap.ascan.set_option_max_scan_duration_in_mins(30)  # จำกัดเวลาสแกน
zap.ascan.set_option_thread_per_host(5)  # เพิ่ม threads
zap.ascan.set_option_host_per_scan(3)  # จำกัด concurrent hosts
```

### 11.5 การ Monitor และ Debug

#### การติดตาม Progress:
```python
def monitor_scan_progress(scan_id, scan_type='ascan'):
    """ติดตาม progress ของการสแกน"""
    start_time = time.time()
    
    while True:
        if scan_type == 'ascan':
            status = int(zap.ascan.status(scan_id))
            messages = zap.ascan.messages_ids(scan_id)
        elif scan_type == 'spider':
            status = int(zap.spider.status(scan_id))
            messages = zap.spider.results(scan_id)
        
        elapsed = time.time() - start_time
        
        print(f'Progress: {status}% | Elapsed: {elapsed:.0f}s | Messages: {len(messages)}')
        
        if status >= 100:
            break
            
        time.sleep(5)
```

#### การ Debug API Calls:
```python
import logging

# เปิด debug logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger('zapv2')

# หรือใช้ custom logging
class ZAPLogger:
    def log_api_call(self, endpoint, params):
        print(f'🔍 ZAP API Call: {endpoint}')
        print(f'   Parameters: {params}')
        
    def log_response(self, response):
        print(f'📋 Response: {response[:200]}...' if len(str(response)) > 200 else f'📋 Response: {response}')

logger = ZAPLogger()
```

---

## 🏆 บทที่ 12: การเปรียบเทียบกับเครื่องมืออื่น

### 12.1 ZAP vs SQLmap

| คุณสมบัติ | OWASP ZAP | SQLmap |
|-----------|-----------|---------|
| **จุดเน้น** | Web App Security ทั่วไป | SQL Injection เฉพาะทาง |
| **GUI** | ✅ มี GUI ที่ใช้งานง่าย | ❌ Command line เท่านั้น |
| **การสแกน** | Passive + Active Scan แบบครอบคลุม | เฉพาะ SQL Injection แต่ลึกมาก |
| **ความเร็ว** | ปานกลาง (สแกนหลายประเภท) | เร็ว (เฉพาะ SQL) |
| **Learning Curve** | ง่าย (มี GUI) | ยาก (ต้องเข้าใจ parameters) |
| **การใช้งานใน CI/CD** | ✅ เหมาะมาก | ✅ เหมาะ (สำหรับ SQL testing) |

### 12.2 ZAP vs Burp Suite

| คุณสมบัติ | OWASP ZAP | Burp Suite |
|-----------|-----------|------------|
| **ราคา** | ฟรี | Professional: $449/ปี |
| **การใช้งาน** | ง่าย สำหรับมือใหม่ | ซับซ้อน สำหรับมืออาชีพ |
| **Extensions** | Add-ons ฟรี | Extensions หลากหลาย (บางส่วนเสียเงิน) |
| **Performance** | ปานกลาง | เร็วกว่า (โดยเฉพาะ Pro) |
| **Community** | OWASP Community | Commercial Support |
| **Automation** | REST API + Scripts | ✅ มี API แต่ Pro เท่านั้น |

### 12.3 ข้อแนะนำการใช้งาน

#### **ใช้ ZAP เมื่อไหร่:**
- 🎯 ต้องการเครื่องมือฟรีที่ครบครัน
- 🎯 เริ่มต้นเรียนรู้ web security testing
- 🎯 ใช้งานใน CI/CD pipeline
- 🎯 ทดสอบ web applications ทั่วไป
- 🎯 ต้องการ community support

#### **ใช้ SQLmap เมื่อไหร่:**
- 🎯 เฉพาะการทดสอบ SQL Injection  
- 🎯 ต้องการทดสอบแบบลึกและละเอียด
- 🎯 มีความเชี่ยวชาญใน SQL
- 🎯 ทดสוบ database-specific vulnerabilities

#### **การใช้งานร่วมกัน:**
```bash
# 1. ใช้ ZAP สำหรับ reconnaissance และ general scanning
./zap.sh -cmd -quickurl http://localhost:3000 -quickout report.html

# 2. ใช้ SQLmap สำหรับทดสอบ SQL injection เฉพาะจุด
python sqlmap.py -u "http://localhost:3000/api/user?id=1" --batch

# 3. ใช้ ZAP สำหรับ final comprehensive scan
./zap-full-scan.py -t http://localhost:3000 -r final_report.html
```

---

## 📚 บทที่ 13: การเรียนรู้เพิ่มเติมและการพัฒนาทักษะ

### 13.1 การศึกษาเพิ่มเติม

#### **Official Resources:**
- 📖 [ZAP User Guide](https://www.zaproxy.org/docs/)
- 📖 [ZAP Developer Guide](https://www.zaproxy.org/docs/developer/)
- 🎥 [ZAP YouTube Channel](https://www.youtube.com/zaproxy)
- 📧 [ZAP Mailing Lists](https://groups.google.com/group/zaproxy-users)

#### **Practice Platforms:**
- 🕷️ **DVWA** - Damn Vulnerable Web Application
- 🕷️ **WebGoat** - OWASP WebGoat
- 🕷️ **Mutillidae** - OWASP Mutillidae
- 🕷️ **Juice Shop** - OWASP Juice Shop

### 13.2 การพัฒนา Add-ons และ Scripts

#### สร้าง Custom Passive Scan Rule:
```javascript
// ตัวอย่าง Passive Scan Script
function scan(ps, msg, src) {
    var url = msg.getRequestHeader().getURI().toString();
    var responseHeader = msg.getResponseHeader();
    var responseBody = msg.getResponseBody().toString();
    
    // ตรวจหา API keys ใน response
    var apiKeyPatterns = [
        /['\"]api[_-]?key['\"]:\s*['\"]([A-Za-z0-9]{20,})['\"]/, 
        /['\"]access[_-]?token['\"]:\s*['\"]([A-Za-z0-9]{20,})['\"]/, 
        /['\"]secret[_-]?key['\"]:\s*['\"]([A-Za-z0-9]{20,})['\"]/ 
    ];
    
    for (var i = 0; i < apiKeyPatterns.length; i++) {
        var match = responseBody.match(apiKeyPatterns[i]);
        if (match) {
            ps.raiseAlert(
                2,  // Risk: Medium
                3,  // Confidence: High
                'API Key Exposure',
                'API key found in response body',
                url,
                '',
                match[1],  // Attack (the found key)
                'Found potential API key: ' + match[1].substring(0, 10) + '...',
                'Remove API keys from client-side code',
                '',
                200,  // CWE ID
                13,   // WASC ID  
                msg
            );
        }
    }
    
    // ตรวจหา debug information
    if (responseBody.includes('DEBUG') || responseBody.includes('TRACE') || responseBody.includes('stacktrace')) {
        ps.raiseAlert(
            1,  // Risk: Low
            2,  // Confidence: Medium
            'Debug Information Disclosure',
            'Debug information found in response',
            url,
            '',
            '',
            'Response contains debug information',
            'Remove debug information from production responses',
            '',
            200,
            13,
            msg
        );
    }
}
```

#### สร้าง Custom Active Scan Rule:
```javascript
// ตัวอย่าง Active Scan Script
function scan(as, msg, param, value) {
    var url = msg.getRequestHeader().getURI().toString();
    
    // Test payloads สำหรับ NoSQL injection
    var nosqlPayloads = [
        '{"$ne": null}',
        '{"$gt": ""}', 
        '{"$where": "this.username == this.username"}',
        '{"$regex": ".*"}'
    ];
    
    for (var i = 0; i < nosqlPayloads.length; i++) {
        var testMsg = msg.cloneRequest();
        
        // แทนที่ parameter value ด้วย payload
        as.setParam(testMsg, param, nosqlPayloads[i]);
        
        // ส่ง request
        as.sendAndReceive(testMsg, false, false);
        
        var responseBody = testMsg.getResponseBody().toString();
        var responseTime = testMsg.getTimeElapsedMillis();
        
        // วิเคราะห์ response
        if (responseBody.includes('MongoError') || 
            responseBody.includes('SyntaxError') ||
            responseTime > 5000) {  // Response ช้าผิดปกติ
            
            as.raiseAlert(
                3,  // Risk: High
                2,  // Confidence: Medium
                'NoSQL Injection',
                'Possible NoSQL injection vulnerability',
                testMsg.getRequestHeader().getURI().toString(),
                param,
                nosqlPayloads[i],
                'NoSQL error or unusual response time detected',
                'Use parameterized queries and input validation',
                'https://owasp.org/www-project-top-ten/2017/A1_2017-Injection',
                943,  // CWE ID for NoSQL injection
                19,   // WASC ID
                testMsg
            );
            
            return;  // พบช่องโหว่แล้ว หยุดทดสอบ payload อื่น
        }
    }
}
```

### 13.3 การมีส่วนร่วมในชุมชน

#### การส่ง Bug Reports:
1. 🔍 **ตรวจสอบ Issues ที่มีอยู่** ใน [GitHub](https://github.com/zaproxy/zaproxy/issues)
2. 📝 **สร้าง Issue ใหม่** พร้อมรายละเอียด:
   - ZAP version
   - Operating system
   - Steps to reproduce
   - Expected vs actual behavior
   - Log files (ถ้ามี)

#### การพัฒนา Add-ons:
```java
// ตัวอย่าง Java Add-on structure
public class MyCustomAddon extends ExtensionAdaptor {
    
    public static final String NAME = "MyCustomAddon";
    
    @Override
    public String getUIName() {
        return NAME;
    }
    
    @Override
    public void hook(ExtensionHook extensionHook) {
        super.hook(extensionHook);
        
        // เพิ่ม menu item
        if (getView() != null) {
            extensionHook.getHookMenu().addToolsMenuItem(getMenuItemCustom());
        }
        
        // เพิ่ม passive scan rule
        extensionHook.addPassiveScanRule(new MyPassiveScanRule());
    }
    
    private ZapMenuItem getMenuItemCustom() {
        ZapMenuItem menuItem = new ZapMenuItem("my.custom.menu.item");
        menuItem.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                // Custom action logic
                showCustomDialog();
            }
        });
        return menuItem;
    }
}
```

---

## 🎯 สรุปและเส้นทางการเรียนรู้

### การเรียนรู้แบบขั้นตอน:

#### **ระดับ Beginner (1-2 สัปดาห์):**
1. ทำความเข้าใจพื้นฐาน web security
2. ติดตั้งและทดลองใช้ ZAP GUI  
3. ทำการสแกนเบื้องต้นกับ vulnerable applications
4. เรียนรู้การอ่าน alerts และ reports

#### **ระดับ Intermediate (1 เดือน):**
1. เรียนรู้การใช้ ZAP command line
2. การตั้งค่า contexts และ authentication
3. การเขียน scripts พื้นฐาน
4. การใช้งาน ZAP API

#### **ระดับ Advanced (2-3 เดือน):**
1. การพัฒนา custom add-ons
2. การใช้งานใน CI/CD pipelines
3. การปรับแต่ง scan policies
4. การแก้ไข false positives

#### **ระดับ Expert (6+ เดือน):**
1. การสนับสนุนชุมชน ZAP
2. การพัฒนา security testing methodologies
3. การสอนและถ่ายทอดความรู้
4. การมีส่วนร่วมใน OWASP projects

### เส้นทางอาชีพ:

#### **Security Tester/Analyst:**
- ใช้ ZAP ในการทดสอบความปลอดภัย
- วิเคราะห์และรายงานช่องโหว่
- แนะนำการแก้ไขปัญหา

#### **DevSecOps Engineer:**
- ผสมผสาน ZAP เข้ากับ CI/CD
- Automation security testing
- Security monitoring และ alerting

#### **Security Consultant:**
- ให้คำปรึกษาด้านความปลอดภัย
- ออกแบบ security testing strategy
- Training และ knowledge transfer

### แหล่งข้อมูลเพิ่มเติม:

#### **เอกสารเทคนิค:**
- 📚 [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- 📚 [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- 📚 [ZAP Scripting Guide](https://www.zaproxy.org/docs/desktop/addons/script-console/)

#### **การฝึกปฏิบัติ:**
- 🏆 **Bug Bounty Programs** - HackerOne, Bugcrowd
- 🏆 **CTF Competitions** - PicoCTF, OverTheWire
- 🏆 **Vulnerable Apps** - DVWA, Juice Shop, WebGoat

#### **ชุมชน:**
- 💬 [ZAP Users Group](https://groups.google.com/group/zaproxy-users)
- 💬 [OWASP Slack](https://owasp.slack.com)
- 💬 [ZAP GitHub Discussions](https://github.com/zaproxy/zaproxy/discussions)

---

## 🎉 สรุป

OWASP ZAP เป็นเครื่องมือที่ทรงพลังและครอบคลุมสำหรับการทดสอบความปลอดภัยของเว็บแอปพลิเคชัน ด้วยความเป็น open source และการสนับสนุนจากชุมชน OWASP ทำให้ ZAP เป็นตัวเลือกที่ยอดเยี่ยมสำหรับทั้งผู้เริ่มต้นและมืออาชีพ

**จุดแข็งหลักของ ZAP:**
- 🆓 ฟรีและ open source
- 🎨 GUI ที่ใช้งานง่าย
- 🤖 Automation capabilities ที่ครบครัน
- 🔧 Extensibility ผ่าน add-ons และ scripts
- 🌐 Active community support

**การใช้งานร่วมกับ SQLmap:**
ZAP และ SQLmap สามารถทำงานร่วมกันได้อย่างดี โดย ZAP ใช้สำหรับการสแกนแบบครอบคลุม ส่วน SQLmap ใช้สำหรับการทดสอบ SQL injection เฉพาะทาง

**ข้อแนะนำสำหรับการเริ่มต้น:**
1. เริ่มจากการใช้ ZAP GUI กับ vulnerable applications
2. เรียนรู้การอ่านและวิเคราะห์ alerts
3. ทดลองใช้ command line และ API
4. พัฒนาทักษะไป automation และ CI/CD integration

การเรียนรู้ ZAP จะช่วยให้คุณมีพื้นฐานที่แข็งแกร่งในด้าน web application security testing และเป็นก้าวแรกที่สำคัญในการเป็น security professional 🛡️

---

*📝 บทเรียนนี้จัดทำขึ้นเพื่อการศึกษาและการทดสอบความปลอดภัยอย่างถูกกฎหมายเท่านั้น*

**เวอร์ชัน:** 1.0  
**วันที่อัพเดท:** ${new Date().toLocaleDateString('th-TH')}  
**ผู้เขียน:** Web Security Testing Tool Project Team