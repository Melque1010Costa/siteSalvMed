const fs = require('fs');
const path = require('path');

// 1. Verify Image Files Exist
const imgDir = path.join(__dirname, '../public/img');
const requiredImages = [
    'doctor_larissa.png',
    'doctor_synthia.png',
    'doctor_matheus.png',
    'doctor_lucas.png',
    'doctor_goulart.png'
];

console.log('--- Verifying Image Files ---');
requiredImages.forEach(img => {
    const filePath = path.join(imgDir, img);
    if (fs.existsSync(filePath)) {
        console.log(`[OK] Found: ${img}`);
    } else {
        console.error(`[MISSING] ${img}`);
    }
});

// 2. Verify HTML References
const htmlPath = path.join(__dirname, '../public/index.html');
const htmlContent = fs.readFileSync(htmlPath, 'utf8');

console.log('\n--- Verifying HTML References ---');
requiredImages.forEach(img => {
    if (htmlContent.includes(`img/${img}`)) {
        console.log(`[OK] Referenced in HTML: ${img}`);
    } else {
        console.error(`[MISSING] Not referenced in HTML: ${img}`);
    }
});
