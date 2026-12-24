const { test, expect } = require('../../src/fixtures/baseTest');

test.describe('REST API Contract & Schema Testing', { tag: ['@teamC', '@api'] }, () => {
  const postSchema = {
    type: 'object',
    properties: { userId: { type: 'number' }, id: { type: 'number' }, title: { type: 'string' }, body: { type: 'string' } },
    required: ['userId', 'id', 'title', 'body'],
  };

  test('Validates GET endpoint and JSON Schema', { tag: ['@smoke'] }, async ({ api }) => {
    const res = await api.get('https://jsonplaceholder.typicode.com/posts/1');
    await api.validateSchema(res, postSchema);
  });

  test('Validates POST request creation', { tag: ['@regression'] }, async ({ api }) => {
    const payload = { title: 'Enterprise Playwright', body: 'Framework v5.2.0', userId: 1 };
    const res = await api.post('https://jsonplaceholder.typicode.com/posts', payload);
    expect((await res.json()).title).toBe(payload.title);
  });
});
