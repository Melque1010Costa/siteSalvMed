const http = require('http');

function request(options, data) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, body: JSON.parse(body) });
                } catch (e) {
                    resolve({ status: res.statusCode, body });
                }
            });
        });
        req.on('error', reject);
        if (data) req.write(JSON.stringify(data));
        req.end();
    });
}

async function runTest() {
    console.log('Verifying Doctor View...');
    const baseUrl = { hostname: 'localhost', port: 3000, headers: { 'Content-Type': 'application/json' } };

    try {
        // 1. Login as Doctor (using the credentials from seed.js or created during flow)
        // I'll try the one I know exists or create one if needed.
        // Let's try 'house@salvmed.com' which was mentioned in the prompt.
        console.log('1. Logging in Doctor (house@salvmed.com)...');
        const loginRes = await request({ ...baseUrl, path: '/api/login', method: 'POST' }, {
            email: 'house@salvmed.com', password: 'password123' // Assuming this password from seed
        });

        if (loginRes.status !== 200) {
            // Try '123456' if 'password123' fails (common test password)
            console.log('   First login failed, trying password "123456"...');
            const loginRes2 = await request({ ...baseUrl, path: '/api/login', method: 'POST' }, {
                email: 'house@salvmed.com', password: '123456'
            });
            if (loginRes2.status !== 200) throw new Error('Doctor login failed: ' + JSON.stringify(loginRes2.body));
            var token = loginRes2.body.token;
        } else {
            var token = loginRes.body.token;
        }

        console.log('   Doctor Token obtained.');

        // 2. Fetch My Appointments
        console.log('2. Fetching My Appointments...');
        const appointmentsRes = await request({
            ...baseUrl,
            path: `/api/doctor/appointments`,
            method: 'GET',
            headers: { ...baseUrl.headers, 'Authorization': `Bearer ${token}` }
        });

        if (appointmentsRes.status !== 200) throw new Error('Fetch appointments failed: ' + JSON.stringify(appointmentsRes.body));

        console.log('   Appointments fetched successfully.');
        console.log(`   Count: ${appointmentsRes.body.length}`);
        console.log('   Data:', JSON.stringify(appointmentsRes.body, null, 2));

    } catch (error) {
        console.error('FAILED:', error.message);
    }
}

runTest();
