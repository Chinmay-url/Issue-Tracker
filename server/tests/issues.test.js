const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Issue = require('../src/models/Issue');

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});
afterEach(async () => { await Issue.deleteMany({}); });
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe('Issues API', () => {
  it('creates an issue with defaults', async () => {
    const res = await request(app).post('/api/issues').send({ title: 'Login bug' });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('open');
    expect(res.body.priority).toBe('medium');
    expect(await Issue.countDocuments()).toBe(1);
  });

  it('rejects an invalid issue', async () => {
    const res = await request(app).post('/api/issues').send({ title: 'ab', priority: 'urgent' });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('filters by status and searches by title', async () => {
    await Issue.create([
      { title: 'Server down', status: 'open' },
      { title: 'Typo in footer', status: 'closed' },
    ]);
    const byStatus = await request(app).get('/api/issues?status=closed');
    expect(byStatus.body).toHaveLength(1);
    const bySearch = await request(app).get('/api/issues?q=server');
    expect(bySearch.body[0].title).toBe('Server down');
  });

  it('updates an issue', async () => {
    const issue = await Issue.create({ title: 'Fix CI' });
    const res = await request(app).put(`/api/issues/${issue._id}`).send({ status: 'resolved' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('resolved');
  });

  it('returns 404 for a missing id and 400 for a bad id', async () => {
    const missing = await request(app).get(`/api/issues/${new mongoose.Types.ObjectId()}`);
    expect(missing.status).toBe(404);
    const bad = await request(app).get('/api/issues/123');
    expect(bad.status).toBe(400);
  });

  it('deletes an issue', async () => {
    const issue = await Issue.create({ title: 'Remove me' });
    const res = await request(app).delete(`/api/issues/${issue._id}`);
    expect(res.status).toBe(200);
    expect(await Issue.countDocuments()).toBe(0);
  });

  it('returns stats', async () => {
    await Issue.create([{ title: 'One' }, { title: 'Two', status: 'closed' }]);
    const res = await request(app).get('/api/issues/stats');
    expect(res.body).toMatchObject({ open: 1, closed: 1, total: 2 });
  });
});
