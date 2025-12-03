const http = require('http');

function checkUrl(path) {
    return new Promise((resolve, reject) => {
        http.get(`http://localhost:3000${path}`, (res) => {
            console.log(`${path}: ${res.statusCode}`);
            resolve();
        }).on('error', (e) => {
            console.error(`${path}: Error - ${e.message}`);
            resolve();
        });
    });
}

async function verify() {
    await checkUrl('/api/stats');
    await checkUrl('/img/default-profile.png');
}

verify();
