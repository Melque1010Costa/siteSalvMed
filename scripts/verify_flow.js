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
        if (data && Object.keys(data).length > 0) req.write(JSON.stringify(data));
        req.end();
    });
}

async function runTest() {
    console.log('Starting Verification...');

    const baseUrl = { hostname: 'localhost', port: 3000, headers: { 'Content-Type': 'application/json' } };

    try {
        // 1. Login Admin
        console.log('1. Logging in Admin...');
        const adminLogin = await request({ ...baseUrl, path: '/api/login', method: 'POST' }, {
            email: 'admin@salvmed.com', password: '123456' // From seed
        });
        if (adminLogin.status !== 200) throw new Error('Admin login failed: ' + JSON.stringify(adminLogin.body));
        const adminToken = adminLogin.body.token;
        console.log('   Admin Token obtained.');

        // 2. Create New Doctor
        console.log('2. Creating New Doctor...');
        const docEmail = `newdoc${Date.now()}@test.com`;
        const docCrm = 'CRM-TEST-' + Date.now();
        const createDoc = await request({
            ...baseUrl,
            path: '/api/admin/doctors',
            method: 'POST',
            headers: { ...baseUrl.headers, 'Authorization': `Bearer ${adminToken}` }
        }, {
            name: 'Dr. Test',
            email: docEmail,
            password: 'password123',
            phone: '999999999',
            specialtyId: 1, // Cardiologia
            crm: docCrm,
            bio: 'Test Bio'
        });
        if (createDoc.status !== 201) throw new Error('Create Doctor failed: ' + JSON.stringify(createDoc.body));
        console.log('   Doctor created.');

        // 3. Login as Patient (Create one first)
        console.log('3. Registering Patient...');
        const patientEmail = `patient${Date.now()}@test.com`;
        const register = await request({ ...baseUrl, path: '/api/register', method: 'POST' }, {
            name: 'Test Patient', email: patientEmail, password: 'password123', phone: '888888888'
        });
        if (register.status !== 201) throw new Error('Register Patient failed: ' + JSON.stringify(register.body));

        console.log('   Logging in Patient...');
        const patientLogin = await request({ ...baseUrl, path: '/api/login', method: 'POST' }, {
            email: patientEmail, password: 'password123'
        });
        const patientToken = patientLogin.body.token;
        const patientId = patientLogin.body.user.id;
        console.log('   Patient logged in.');

        // 4. Get Doctors for Specialty 1
        console.log('4. Fetching Doctors...');
        const doctors = await request({ ...baseUrl, path: '/api/doctors?specialtyId=1', method: 'GET' });
        const targetDoctor = doctors.body.find(d => d.crm === docCrm);
        if (!targetDoctor) throw new Error('Created doctor not found in list');
        console.log('   Found created doctor:', targetDoctor.name);

        // 5. Book Appointment
        console.log('5. Booking Appointment...');
        const book = await request({
            ...baseUrl,
            path: '/api/appointments',
            method: 'POST',
            headers: { ...baseUrl.headers, 'Authorization': `Bearer ${patientToken}` }
        }, {
            userId: patientId,
            specialtyId: 1,
            doctorId: targetDoctor.id,
            date: '2025-12-25',
            time: '10:00'
        });
        if (book.status !== 201) throw new Error('Booking failed: ' + JSON.stringify(book.body));
        console.log('   Appointment booked.');

        // 6. Login as New Doctor
        console.log('6. Logging in as New Doctor...');
        const docLogin = await request({ ...baseUrl, path: '/api/login', method: 'POST' }, {
            email: docEmail, password: 'password123'
        });
        const docToken = docLogin.body.token;
        console.log('   Doctor logged in.');

        // 7. Check Schedule
        console.log('7. Checking Doctor Schedule...');
        const schedule = await request({
            ...baseUrl,
            path: '/api/doctor/appointments',
            method: 'GET',
            headers: { ...baseUrl.headers, 'Authorization': `Bearer ${docToken}` }
        }, {});

        if (!Array.isArray(schedule.body)) {
            console.log('Schedule Response:', schedule.status, JSON.stringify(schedule.body, null, 2));
            throw new Error('Schedule body is not an array');
        }
        const appointment = schedule.body.find(a => a.appointment_date.includes('2025-12-25') && a.appointment_time.includes('10:00'));
        if (!appointment) throw new Error('Appointment not found in doctor schedule');
        console.log('   Appointment verified in schedule!');

        console.log('SUCCESS: Full flow verified.');

    } catch (error) {
        console.error('FAILED:', error.message);
        process.exit(1);
    }
}

runTest();
