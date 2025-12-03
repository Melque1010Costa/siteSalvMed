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
    console.log('Verifying Calendar Backend...');
    const baseUrl = { hostname: 'localhost', port: 3000, headers: { 'Content-Type': 'application/json' } };

    try {
        // 1. Login Admin
        console.log('1. Logging in Admin...');
        const adminLogin = await request({ ...baseUrl, path: '/api/login', method: 'POST' }, {
            email: 'admin@salvmed.com', password: '123456'
        });

        if (adminLogin.status !== 200) throw new Error('Admin login failed');
        const token = adminLogin.body.token;
        console.log('   Admin Token obtained.');

        // 2. Get Doctors to find an ID
        console.log('2. Fetching Doctors...');
        const doctorsRes = await request({
            ...baseUrl,
            path: '/api/admin/doctors',
            method: 'GET',
            headers: { ...baseUrl.headers, 'Authorization': `Bearer ${token}` }
        });

        if (doctorsRes.status !== 200) throw new Error('Fetch doctors failed');
        const doctors = doctorsRes.body;
        if (doctors.length === 0) throw new Error('No doctors found');

        const doctorId = doctors[0].id;
        console.log(`   Testing with Doctor ID: ${doctorId}`);

        // 3. Fetch Appointments for that Doctor
        console.log('3. Fetching Appointments...');
        const appointmentsRes = await request({
            ...baseUrl,
            path: `/api/admin/doctors/${doctorId}/appointments`,
            method: 'GET',
            headers: { ...baseUrl.headers, 'Authorization': `Bearer ${token}` }
        });

        if (appointmentsRes.status !== 200) throw new Error('Fetch appointments failed: ' + JSON.stringify(appointmentsRes.body));

        console.log('   Appointments fetched successfully.');
        console.log(`   Count: ${appointmentsRes.body.length}`);

        console.log('SUCCESS: Calendar backend verified.');

    } catch (error) {
        console.error('FAILED:', error.message);
        process.exit(1);
    }
}

runTest();
