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
  // ---- CREATE ----
  it('creates an issue with defaults', async () => {
    const res = await request(app).post('/api/issues').send({ title: 'Login bug' });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('open');
    expect(res.body.priority).toBe('medium');
    expect(await Issue.countDocuments()).toBe(1);
  });

  it('rejects a short title (<3 chars)', async () => {
    const res = await request(app).post('/api/issues').send({ title: 'ab', priority: 'urgent' });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('rejects a missing title', async () => {
    const res = await request(app).post('/api/issues').send({ priority: 'high' });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('creates an issue with all fields', async () => {
    const res = await request(app).post('/api/issues').send({
      title: 'Fix crash on startup',
      description: 'App crashes when clicking submit',
      assignee: 'alice',
      priority: 'high',
      status: 'in-progress',
    });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Fix crash on startup');
    expect(res.body.description).toBe('App crashes when clicking submit');
    expect(res.body.assignee).toBe('alice');
    expect(res.body.priority).toBe('high');
    expect(res.body.status).toBe('in-progress');
  });

  // ---- UPDATE ----
  it('updates an issue status', async () => {
    const issue = await Issue.create({ title: 'Fix CI' });
    const res = await request(app).put(`/api/issues/${issue._id}`).send({ status: 'resolved' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('resolved');
  });

  it('updates an issue with multiple fields', async () => {
    const issue = await Issue.create({ title: 'Fix CI' });
    const res = await request(app).put(`/api/issues/${issue._id}`).send({
      title: 'Fixed CI',
      priority: 'critical',
      status: 'closed',
    });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Fixed CI');
    expect(res.body.priority).toBe('critical');
    expect(res.body.status).toBe('closed');
  });

  it('returns 404 for updating a valid but missing id', async () => {
    const res = await request(app).put(`/api/issues/${new mongoose.Types.ObjectId()}`).send({ status: 'open' });
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Issue not found');
  });

  it('returns 400 for updating with a bad id format', async () => {
    const res = await request(app).put('/api/issues/123').send({ status: 'open' });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid issue id');
  });

  // ---- DELETE ----
  it('deletes an issue', async () => {
    const issue = await Issue.create({ title: 'Remove me' });
    const res = await request(app).delete(`/api/issues/${issue._id}`);
    expect(res.status).toBe(200);
    expect(await Issue.countDocuments()).toBe(0);
  });

  it('returns 404 for deleting a non-existent issue', async () => {
    const res = await request(app).delete(`/api/issues/${new mongoose.Types.ObjectId()}`);
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Issue not found');
  });

  // ---- INVALID INPUT / FILTERS ----
  it('rejects invalid priority enum', async () => {
    const res = await request(app).post('/api/issues').send({ title: 'Bad priority', priority: 'urgent' });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('rejects invalid status enum', async () => {
    const res = await request(app).post('/api/issues').send({ title: 'Bad status', status: 'pending' });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('filters by status', async () => {
    await Issue.create([
      { title: 'Server down', status: 'open' },
      { title: 'Typo in footer', status: 'closed' },
    ]);
    const byStatus = await request(app).get('/api/issues?status=closed');
    expect(byStatus.body).toHaveLength(1);
    expect(byStatus.body[0].title).toBe('Typo in footer');
  });

  it('searches by title (case-insensitive)', async () => {
    await Issue.create([
      { title: 'Server down', status: 'open' },
      { title: 'Typo in footer', status: 'closed' },
    ]);
    const bySearch = await request(app).get('/api/issues?q=server');
    expect(bySearch.body).toHaveLength(1);
    expect(bySearch.body[0].title).toBe('Server down');
  });

  it('filters by priority and status combined', async () => {
    await Issue.create([
      { title: 'High pri open', status: 'open', priority: 'high' },
      { title: 'Low pri closed', status: 'closed', priority: 'low' },
      { title: 'High pri closed', status: 'closed', priority: 'high' },
    ]);
    const res = await request(app).get('/api/issues?priority=high&status=closed');
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('High pri closed');
  });

  it('returns 404 for a missing id', async () => {
    const res = await request(app).get(`/api/issues/${new mongoose.Types.ObjectId()}`);
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Issue not found');
  });

  // ---- STATS ----
  it('returns stats', async () => {
    await Issue.create([
      { title: 'One' },
      { title: 'Two', status: 'closed' },
    ]);
    const res = await request(app).get('/api/issues/stats');
    expect(res.body).toMatchObject({ open: 1, closed: 1, total: 2 });
  });
});
