const fs = require('fs');

const spec = JSON.parse(fs.readFileSync('openapi.json', 'utf8'));

const collection = {
  info: {
    name: 'Adiss Eats API - Day 69',
    description: 'API testing collection generated from the Day 69 OpenAPI specification.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
  },
  item: []
};

const folders = {
  health: { name: '01 - Health and Performance', item: [] },
  auth: { name: '02 - Authentication', item: [] },
  orders: { name: '03 - Order Management', item: [] },
  security: { name: '04 - Security Attacks', item: [] },
  support: { name: '05 - Support and Queue', item: [] },
  dishes: { name: '06 - Dish Management', item: [] },
  restaurants: { name: '07 - Restaurant Management', item: [] }
};

function folderFor(path) {
  if (path.includes('/auth/')) return 'auth';
  if (path.includes('/orders')) return 'orders';
  if (path.includes('/support-messages')) return 'support';
  if (path.includes('/dishes')) return 'dishes';
  if (path.includes('/restaurants')) return 'restaurants';
  if (path.includes('/performance') || path === '/api/v1') return 'health';
  return 'health';
}

for (const [path, methods] of Object.entries(spec.paths)) {
  for (const [method, operation] of Object.entries(methods)) {
    if (!['get', 'post', 'put', 'patch', 'delete'].includes(method)) continue;

    const route = path.replace(/\{([^}]+)\}/g, ':$1');
    const name = operation.summary || `${method.toUpperCase()} ${path}`;

    const request = {
      name,
      request: {
        method: method.toUpperCase(),
        header: [{ key: 'Accept', value: 'application/json' }],
        url: {
          raw: `{{baseUrl}}${route}`,
          host: ['{{baseUrl}}'],
          path: route.split('/').filter(Boolean).map(part => part.startsWith(':') ? part.slice(1) : part)
        },
        description: operation.description || name
      },
      response: []
    };

    if (operation.requestBody) {
      request.request.header.push({
        key: 'Content-Type',
        value: 'application/json'
      });
      request.request.body = {
        mode: 'raw',
        raw: '{}',
        options: { raw: { language: 'json' } }
      };
    }

    const key = folderFor(path);
    folders[key].item.push(request);
  }
}

collection.item = Object.values(folders).filter(folder => folder.item.length);

fs.mkdirSync('postman', { recursive: true });

fs.writeFileSync(
  'postman/Adiss-Eats-Day69.postman_collection.json',
  JSON.stringify(collection, null, 2)
);

console.log('Collection generated successfully.');
console.log('Requests:', collection.item.reduce((n, f) => n + f.item.length, 0));
console.log('Folders:', collection.item.length);
