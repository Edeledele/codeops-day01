const fs = require('fs');
const file = 'postman/Adiss-Eats-Day69.postman_collection.json';
const c = JSON.parse(fs.readFileSync(file, 'utf8'));

function login(name, email, token, saveRefresh = false) {
  const exec = [
    'pm.test("Login succeeds", () => pm.response.to.have.status(201) || pm.response.to.have.status(200));',
    'const data = pm.response.json();',
    `pm.expect(data.accessToken).to.be.a("string");`,
    `pm.environment.set("${token}", data.accessToken);`,
    ...(saveRefresh ? ['pm.expect(data.refreshToken).to.be.a("string");','pm.environment.set("refreshToken", data.refreshToken);'] : [])
  ];
  return {
    name,
    request: {
      method: 'POST',
      header: [{key:'Content-Type',value:'application/json'}],
      url: {raw:'{{baseUrl}}/api/v1/auth/login',host:['{{baseUrl}}'],path:['api','v1','auth','login']},
      body: {mode:'raw',raw:JSON.stringify({email:`{{${email}}}`,password:'{{'+(email==='customerEmail'?'customerPassword':'staffPassword')+'}}'}),options:{raw:{language:'json'}}}
    },
    event: [{listen:'test',script:{type:'text/javascript',exec}}]
  };
}

const setup = {
  name: '00 - Authentication Setup',
  item: [
    login('Login as customer and save token','customerEmail','customerToken',true),
    login('Login as restaurant owner and save token','staffEmail','staffToken')
  ]
};

c.item = c.item.filter(x => x.name !== setup.name);
c.item.unshift(setup);

function walk(items) {
  for (const folder of items || []) {
    if (folder.item) { walk(folder.item); continue; }
    const r = folder.request;
    if (!r) continue;
    const url = r.url?.raw || '';
    if (!url.includes('/api/v1/')) continue;
    if (url.includes('/auth/') || url.includes('/support-messages') ||
        url.includes('/performance/') || url.endsWith('/api/v1')) continue;

    const staff = url.includes('/orders/') && (r.method === 'PATCH' || url.includes('/restaurants/'));
    r.auth = {type:'bearer',bearer:[{key:'token',value:staff?'{{staffToken}}':'{{customerToken}}',type:'string'}]};
  }
}
walk(c.item);

fs.writeFileSync(file, JSON.stringify(c,null,2)+'\n');
console.log('Added customer and staff login setup; configured protected-request tokens.');
