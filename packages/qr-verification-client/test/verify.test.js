import test from 'node:test';
import assert from 'node:assert/strict';
import { createQrVerificationClient, QrVerificationError } from '../src/index.js';

const genuineResponse = {
  result: 'GENUINE',
  productSummary: { name: 'Sample product', brand: 'Sample brand' },
  sellerSummary: { displayName: 'Sample seller', verified: true },
};

function jsonResponse(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

test('verify calls the public endpoint with an encoded token and no credentials', async () => {
  let request;
  const client = createQrVerificationClient({
    baseUrl: 'https://api.example.test/v1/',
    fetchImpl: async (url, options) => {
      request = { url, options };
      return jsonResponse(genuineResponse);
    },
  });

  const result = await client.verify('batch/serial 1');

  assert.equal(request.url, 'https://api.example.test/v1/verify/batch%2Fserial%201');
  assert.equal(request.options.method, 'GET');
  assert.deepEqual(request.options.headers, { Accept: 'application/json' });
  assert.equal('Authorization' in request.options.headers, false);
  assert.deepEqual(result, genuineResponse);
});

test('verify unwraps the documented data envelope', async () => {
  const client = createQrVerificationClient({
    baseUrl: 'https://api.example.test/v1',
    fetchImpl: async () => jsonResponse({ data: genuineResponse }),
  });

  assert.deepEqual(await client.verify('token-1'), genuineResponse);
});

test('verify rejects empty tokens before making a request', async () => {
  let called = false;
  const client = createQrVerificationClient({
    baseUrl: 'https://api.example.test/v1',
    fetchImpl: async () => {
      called = true;
      return jsonResponse(genuineResponse);
    },
  });

  await assert.rejects(() => client.verify('  '), TypeError);
  assert.equal(called, false);
});

test('verify reports HTTP errors with their status', async () => {
  const client = createQrVerificationClient({
    baseUrl: 'https://api.example.test/v1',
    fetchImpl: async () => jsonResponse({ message: 'Not found' }, 404),
  });

  await assert.rejects(
    () => client.verify('unknown'),
    error => error instanceof QrVerificationError && error.status === 404 && error.message === 'Not found',
  );
});

test('verify rejects an unsupported response contract', async () => {
  const client = createQrVerificationClient({
    baseUrl: 'https://api.example.test/v1',
    fetchImpl: async () => jsonResponse({ result: 'MAYBE' }),
  });

  await assert.rejects(() => client.verify('token-2'), QrVerificationError);
});

test('client validates its base URL', () => {
  assert.throws(() => createQrVerificationClient({ baseUrl: '' }), TypeError);
  assert.throws(() => createQrVerificationClient({ baseUrl: 'file:///tmp/api' }), TypeError);
  assert.throws(() => createQrVerificationClient({ baseUrl: 'https://api.example.test/v1?key=x' }), TypeError);
});
