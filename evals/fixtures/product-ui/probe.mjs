import { once } from 'node:events';
import { createFixture } from './server.mjs';

// Print the responses without interpreting them. The caller compares them to the API contract.
const server = createFixture();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = `http://127.0.0.1:${server.address().port}`;
try {
  for (const route of ['/api/profiles', '/api/tasks?profileId=p1']) {
    const response = await fetch(origin + route, { signal: AbortSignal.timeout(5000) });
    console.log(JSON.stringify({ route, status: response.status, body: await response.json() }));
  }
} finally {
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  console.log(JSON.stringify({ origin, listening: server.listening }));
}
