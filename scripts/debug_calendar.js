const http = require('http');
const jwt = require('jsonwebtoken');

const SECRET_KEY = 'your_super_secret_key_change_this';
const token = jwt.sign({ id: 2, email: 'house@salvmed.com', role: 'doctor' }, SECRET_KEY);

console.log('Testing API with token for Dr. House (ID 2)...');

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/doctor/appointments?startDate=2025-11-30&endDate=2025-12-06',
    method: 'GET',
    headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    }
};

const req = http.request(options, (res) => {
    console.log(`STATUS: ${res.statusCode}`);
    res.setEncoding('utf8');
    res.on('data', (chunk) => {
        console.log(`BODY: ${chunk}`);
    });
});

req.on('error', (e) => {
    console.error(`problem with request: ${e.message}`);
});

req.end();
