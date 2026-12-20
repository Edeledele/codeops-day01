const fs = require('fs');
const file = 'postman/Adiss-Eats-Day69.postman_collection.json';
const c = JSON.parse(fs.readFileSync(file, 'utf8'));

function find(name) {
  for (const folder of c.item) {
    const item = (folder.item || []).find(x => x.name === name);
    if (item) return item;
  }
}

function setBody(name, body) {
  const item = find(name);
  if (!item) return;
  item.request.body = {
    mode: 'raw',
    raw: JSON.stringify(body),
    options: { raw: { language: 'json' } }
  };
  if (!item.request.header.some(h => h.key.toLowerCase() === 'content-type')) {
    item.request.header.push({ key: 'Content-Type', value: 'application/json' });
  }
}

setBody('Register a new user account', {
  email: 'day69-{{randomInt}}@example.com',
  password: 'TestPass123!'
});
setBody('Authenticate and receive access and refresh tokens', {
  email: '{{customerEmail}}',
  password: '{{customerPassword}}'
});
setBody('Verify refresh token and rotate both tokens', {
  refreshToken: '{{refreshToken}}'
});

const me = find('Return the authenticated user from req.user');
if (me) me.request.auth = {
  type: 'bearer',
  bearer: [{ key: 'token', value: '{{customerToken}}', type: 'string' }]
};

for (const folder of c.item) {
  if (folder.name !== '00 - Authentication Setup') continue;
  for (const item of folder.item || []) {
    item.event = [{
      listen: 'test',
      script: {
        type: 'text/javascript',
        exec: [
          'pm.test("Login succeeds", () => pm.expect(pm.response.code).to.be.oneOf([200, 201]));',
          'const data = pm.response.json();',
          'pm.test("Access token is returned", () => pm.expect(data.accessToken).to.be.a("string").and.not.empty);',
          'pm.environment.set("' + (item.name.includes('customer') ? 'customerToken' : 'staffToken') + '", data.accessToken);',
          ...(item.name.includes('customer') ? [
            'pm.test("Refresh token is returned", () => pm.expect(data.refreshToken).to.be.a("string").and.not.empty);',
            'pm.environment.set("refreshToken", data.refreshToken);'
          ] : [])
        ]
      }
    }];
  }
}

fs.writeFileSync(file, JSON.stringify(c, null, 2) + '\n');
console.log('Authentication request bodies and token tests updated.');
