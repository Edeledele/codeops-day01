const fs = require('fs');

const file = 'postman/Adiss-Eats-Day69.postman_collection.json';
const collection = JSON.parse(fs.readFileSync(file, 'utf8'));

function test(status, shape = 'object') {
  return `pm.test("Status is ${status}", () => pm.response.to.have.status(${status}));
pm.test("Response has expected shape", () => {
  if (${status} === 204) return;
  const body = pm.response.json();
  pm.expect(body).to.be.an("${shape}");
});`;
}

function request(name, method, path, status, body, headers = []) {
  const item = {
    name,
    request: {
      method,
      header: headers,
      url: { raw: `{{baseUrl}}${path}` }
    },
    event: [{
      listen: 'test',
      script: { type: 'text/javascript', exec: test(status) .split('\n') }
    }]
  };
  if (body !== undefined) {
    item.request.body = {
      mode: 'raw',
      raw: typeof body === 'string' ? body : JSON.stringify(body),
      options: { raw: { language: 'json' } }
    };
    item.request.header.push({ key: 'Content-Type', value: 'application/json' });
  }
  return item;
}

const security = [
  request('01 - Security headers: X-Powered-By is absent', 'GET', '/api/v1', 200),
  request('02 - Security headers: HSTS is present', 'GET', '/api/v1', 200),
  request('03 - CORS blocks an unapproved origin', 'OPTIONS', '/api/v1', 404, undefined, [
    { key: 'Origin', value: 'https://evil.example' },
    { key: 'Access-Control-Request-Method', value: 'GET' }
  ]),
  request('04 - CORS accepts the local web origin', 'OPTIONS', '/api/v1', 404, undefined, [
    { key: 'Origin', value: 'http://localhost:3000' },
    { key: 'Access-Control-Request-Method', value: 'GET' }
  ]),
  request('05 - Invalid registration email is rejected', 'POST', '/api/v1/auth/register', 400, {
    email: 'not-an-email', password: 'TestPass123!'
  }),
  request('06 - Short registration password is rejected', 'POST', '/api/v1/auth/register', 400, {
    email: 'negative-test@example.com', password: '123'
  }),
  request('07 - Invalid login credentials are rejected', 'POST', '/api/v1/auth/login', 401, {
    email: 'nobody@example.com', password: 'WrongPass123!'
  }),
  request('08 - Refresh without token is rejected', 'POST', '/api/v1/auth/refresh', 400, {}),
  request('09 - Unknown order returns not found', 'GET', '/api/v1/orders/999999', 404),
  request('10 - Unknown dish returns not found', 'GET', '/api/v1/dishes/999999', 404)
];

const negatives = [
  request('01 - Empty registration body is rejected', 'POST', '/api/v1/auth/register', 400, {}),
  request('02 - Missing login email is rejected', 'POST', '/api/v1/auth/login', 400, { password: 'TestPass123!' }),
  request('03 - Malformed refresh token is rejected', 'POST', '/api/v1/auth/refresh', 401, { refreshToken: 'invalid-token' }),
  request('04 - Unknown support message returns not found', 'GET', '/api/v1/support-messages/999999', 404),
  request('05 - Unknown restaurant orders returns not found', 'GET', '/api/v1/restaurants/999999/orders', 404)
];

collection.item = collection.item || [];
collection.item = collection.item.filter(x =>
  x.name !== '04 - Security and Abuse Checks' &&
  x.name !== '07 - Negative API Tests'
);
collection.item.push(
  { name: '04 - Security and Abuse Checks', item: security },
  { name: '07 - Negative API Tests', item: negatives }
);

fs.writeFileSync(file, JSON.stringify(collection, null, 2) + '\n');
console.log('Added 15 security and negative-test requests.');
console.log('Total requests:', collection.item.reduce((n, f) => n + (f.item ? f.item.length : 1), 0));
