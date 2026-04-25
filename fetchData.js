const fs = require('fs');
const path = require('path');
const https = require('http');

const destDir = path.join(__dirname, 'public', 'data');
if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
}

const destFile = path.join(destDir, 'colleges.json');

https.get('http://universities.hipolabs.com/search?country=India', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        fs.writeFileSync(destFile, data);
        console.log(`Saved ${JSON.parse(data).length} colleges to ${destFile}`);
    });
}).on('error', err => {
    console.error(err);
});
