const request = require('supertest');
const { spawn } = require('child_process');

function waitForServer(url, timeout = 7000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    (function ping() {
      const req = require('http').request(url, { method: 'GET' }, (res) => {
        resolve();
      });
      req.on('error', (err) => {
        if (Date.now() - start > timeout) return reject(new Error('Timeout waiting for server'));
        setTimeout(ping, 200);
      });
      req.end();
    })();
  });
}

describe('Real e2e (spawn server with babel-register)', () => {
  let serverProcess;
  const url = 'http://localhost:3000/';

  beforeAll(async () => {
    serverProcess = spawn(process.execPath, ['index.js'], { cwd: __dirname + '/../', stdio: ['ignore', 'pipe', 'pipe'] });
    // forward logs for debug
    serverProcess.stdout.on('data', (d) => process.stdout.write(`[server] ${d}`));
    serverProcess.stderr.on('data', (d) => process.stderr.write(`[server-err] ${d}`));
    await waitForServer(url);
  }, 15000);

  afterAll(() => {
    if (serverProcess && !serverProcess.killed) serverProcess.kill();
  });

  test('GET / returns Hello World!', async () => {
    const res = await request('http://localhost:3000').get('/');
    expect(res.status).toBe(200);
    expect(res.text).toBe('Hello World!');
  });
});
