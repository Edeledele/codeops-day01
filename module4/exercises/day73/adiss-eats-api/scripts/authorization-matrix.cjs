
const BASE_URL = 'http://localhost:3000/api/v1';
const PASSWORD = 'Day70-Demo-Only-ChangeMe!';

const roles = [
  {
    name: 'CUSTOMER',
    email: 'customer1@adisseats.et',
    orderId: 7001,
  },
  {
    name: 'RESTAURANT_OWNER_1',
    email: 'owner@adisseats.et',
    orderId: 7001,
  },
  {
    name: 'RESTAURANT_OWNER_2',
    email: 'owner2@adisseats.et',
    orderId: 7001,
  },
  {
    name: 'COURIER',
    email: 'courier@adisseats.et',
    orderId: 7003,
  },
  {
    name: 'ADMIN',
    email: 'admin@adisseats.et',
    orderId: 7001,
  },
];

const tests = [];

function add(name, method, path, body, expected) {
  tests.push({ name, method, path, body, expected });
}

// 1. Health
add('Health check', 'GET', '/', null,
  { all: 200 });

// 2–6. Authentication
add('Register', 'POST', '/auth/register', {},
  { all: 400 });

add('Login validation', 'POST', '/auth/login', {},
  { all: 400 });

add('Refresh validation', 'POST', '/auth/refresh', {},
  { all: 400 });

add('Current user', 'GET', '/auth/me', null,
  { all: 200 });

add('Logout', 'POST', '/auth/logout', null,
  { all: 200 });

// 7–10. Dishes
add('List dishes', 'GET', '/dishes', null,
  { all: 200 });

add('Get dish', 'GET', '/dishes/1', null,
  { all: 200 });

add('Create dish validation', 'POST', '/dishes', {},
  {
    ADMIN: 400,
    RESTAURANT_OWNER_1: 400,
    RESTAURANT_OWNER_2: 400,
    CUSTOMER: 403,
    COURIER: 403,
  });

add('Update dish authorization', 'PATCH', '/dishes/1',
  { unexpectedField: true },
  {
    ADMIN: 400,
    RESTAURANT_OWNER_1: 400,
    RESTAURANT_OWNER_2: 403,
    CUSTOMER: 403,
    COURIER: 403,
  });

// 11–17. Orders
add('List visible orders', 'GET', '/orders', null,
  { all: 200 });

add('List pending orders', 'GET', '/orders/pending', null,
  {
    ADMIN: 200,
    RESTAURANT_OWNER_1: 200,
    RESTAURANT_OWNER_2: 200,
    CUSTOMER: 403,
    COURIER: 403,
  });

add('Slow order endpoint', 'GET', '/orders/slow', null,
  { all: 408 });

add('Get order by policy', 'GET', null, null,
  {
    ADMIN: 200,
    RESTAURANT_OWNER_1: 200,
    RESTAURANT_OWNER_2: 403,
    CUSTOMER: 200,
    COURIER: 200,
  });

add('Create order validation', 'POST', '/orders', {},
  {
    CUSTOMER: 400,
    ADMIN: 403,
    RESTAURANT_OWNER_1: 403,
    RESTAURANT_OWNER_2: 403,
    COURIER: 403,
  });

add('Update order status authorization', 'PATCH',
  '/orders/7003/status',
  { status: 'INVALID_STATUS' },
  {
    ADMIN: 400,
    RESTAURANT_OWNER_1: 400,
    RESTAURANT_OWNER_2: 403,
    CUSTOMER: 403,
    COURIER: 400,
  });

add('Delete nonexistent order safely', 'DELETE',
  '/orders/999999', null,
  {
    ADMIN: 404,
    CUSTOMER: 404,
    RESTAURANT_OWNER_1: 403,
    RESTAURANT_OWNER_2: 403,
    COURIER: 403,
  });

// 18–19. Restaurants
add('List restaurant dishes', 'GET',
  '/restaurants/1/dishes', null,
  { all: 200 });

add('List restaurant orders', 'GET',
  '/restaurants/1/orders', null,
  {
    ADMIN: 200,
    RESTAURANT_OWNER_1: 200,
    RESTAURANT_OWNER_2: 403,
    CUSTOMER: 403,
    COURIER: 403,
  });

// 20–21. Performance
add('Blocking performance endpoint', 'GET',
  '/performance/blocking?ms=100', null,
  { all: 200 });

add('Worker performance endpoint', 'GET',
  '/performance/worker?ms=100', null,
  { all: 200 });

// 22–23. Support
add('Support message validation', 'POST',
  '/support-messages', {},
  { all: 400 });

add('Get nonexistent support result', 'GET',
  '/support-messages/matrix-nonexistent-id', null,
  { all: 404 });

// 24–25. Image uploads
add('Restaurant image upload authorization', 'POST',
  '/restaurants/1/image', null,
  {
    ADMIN: 400,
    RESTAURANT_OWNER_1: 400,
    RESTAURANT_OWNER_2: 403,
    CUSTOMER: 403,
    COURIER: 403,
  });

add('Dish image upload authorization', 'POST',
  '/dishes/1/image', null,
  {
    ADMIN: 400,
    RESTAURANT_OWNER_1: 400,
    RESTAURANT_OWNER_2: 403,
    CUSTOMER: 403,
    COURIER: 403,
  });

async function request(path, method, token, body) {
  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const options = { method, headers };

  if (body !== null) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  options.signal = controller.signal;

  try {
    const response = await fetch(`${BASE_URL}${path}`, options);
    return response.status;
  } finally {
    clearTimeout(timeout);
  }
}

async function login(user) {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: user.email,
      password: PASSWORD,
    }),
  });

  if (!response.ok) {
    throw new Error(`Login failed for ${user.name}: HTTP ${response.status}`);
  }

  const data = await response.json();

  if (!data.accessToken) {
    throw new Error(`No access token returned for ${user.name}`);
  }

  return data.accessToken;
}

async function main() {
  console.log('\nDAY73 — FULL AUTHORIZATION MATRIX\n');

  const tokens = new Map();

  for (const user of roles) {
    tokens.set(user.name, await login(user));
    console.log(`Authenticated: ${user.name}`);
  }

  console.log('\nRunning route/role checks...\n');

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    for (const user of roles) {
      let path = test.path;

      if (test.name === 'Get order by policy') {
        path = `/orders/${user.orderId}`;
      }

      const expected =
        test.expected.all ?? test.expected[user.name];

      try {
        const actual = await request(
          path,
          test.method,
          tokens.get(user.name),
          test.body,
        );

        if (actual === expected) {
          passed++;
          console.log(
            `PASS | ${user.name.padEnd(19)} | ${test.name} | ${actual}`,
          );
        } else {
          failed++;
          console.error(
            `FAIL | ${user.name.padEnd(19)} | ${test.name} | expected ${expected}, received ${actual}`,
          );
        }
      } catch (error) {
        failed++;
        console.error(
          `ERROR | ${user.name} | ${test.name} | ${error.message}`,
        );
      }
    }
  }

  console.log('\n======================================');
  console.log(`Routes: ${tests.length}`);
  console.log(`Roles: ${roles.length}`);
  console.log(`Checks: ${tests.length * roles.length}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log('======================================\n');

  if (failed > 0) {
    process.exitCode = 1;
  } else {
    console.log('ALL AUTHORIZATION MATRIX CHECKS PASSED.');
  }
}

main().catch((error) => {
  console.error('\nMATRIX RUNNER ERROR:', error.message);
  process.exitCode = 1;
});
