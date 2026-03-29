const http = require('http');

const test = (path) => {
  return new Promise((resolve) => {
    http.get(`http://localhost:5000${path}`, (res) => {
      console.log(`PATH: ${path} | STATUS: ${res.statusCode}`);
      resolve();
    }).on('error', (e) => {
      console.log(`PATH: ${path} | ERROR: ${e.message}`);
      resolve();
    });
  });
};

async function run() {
  await test('/api/auth/directory/exporter');
  await test('/api/auth/directory/importer');
  await test('/api/dashboard/stats');
  await test('/');
}

run();
