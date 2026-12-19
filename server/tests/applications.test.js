const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../src/app');
const Application = require('../src/models/Application');

let mongod;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});
afterEach(() => Application.deleteMany({}));

const valid = { company: 'Frigga Cloud', role: 'Software Developer Intern' };

describe('POST /api/applications', () => {
  it('creates an application with default status', async () => {
    const res = await request(app).post('/api/applications').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('Wishlist');
    expect(await Application.countDocuments()).toBe(1);
  });

  it('rejects missing company and bad URL', async () => {
    const res = await request(app).post('/api/applications').send({ role: 'Dev', jobUrl: 'nope' });
    expect(res.status).toBe(400);
    const fields = res.body.errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(['company', 'jobUrl']));
  });

  it('rejects an unknown status', async () => {
    const res = await request(app).post('/api/applications').send({ ...valid, status: 'Maybe' });
    expect(res.status).toBe(400);
  });

  it('creates an application with default priority Medium', async () => {
    const res = await request(app).post('/api/applications').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.priority).toBe('Medium');
  });

  it('rejects an invalid priority', async () => {
    const res = await request(app).post('/api/applications').send({ ...valid, priority: 'Urgent' });
    expect(res.status).toBe(400);
    const fields = res.body.errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(['priority']));
  });
});

describe('GET /api/applications', () => {
  beforeEach(() =>
    Application.create([
      { ...valid, status: 'Applied' },
      { company: 'Acme', role: 'Backend Dev', status: 'Interview' },
    ])
  );

  it('lists all', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.body).toHaveLength(2);
  });
  it('filters by status', async () => {
    const res = await request(app).get('/api/applications?status=Interview');
    expect(res.body).toHaveLength(1);
    expect(res.body[0].company).toBe('Acme');
  });
  it('searches by company or role', async () => {
    const res = await request(app).get('/api/applications?q=frigga');
    expect(res.body).toHaveLength(1);
  });
  it('returns stats per status', async () => {
    const res = await request(app).get('/api/applications/stats');
    expect(res.body.total).toBe(2);
    expect(res.body.byStatus.Applied).toBe(1);
    expect(res.body.byStatus.Offer).toBe(0);
  });
});

describe('PUT / DELETE /api/applications/:id', () => {
  it('updates status', async () => {
    const doc = await Application.create(valid);
    const res = await request(app).put(`/api/applications/${doc._id}`).send({ status: 'Offer' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Offer');
  });
  it('returns 404 for a missing id', async () => {
    const res = await request(app).delete(`/api/applications/${new mongoose.Types.ObjectId()}`);
    expect(res.status).toBe(404);
  });
  it('returns 400 for a malformed id', async () => {
    const res = await request(app).get('/api/applications/123');
    expect(res.status).toBe(400);
  });
  it('deletes an application', async () => {
    const doc = await Application.create(valid);
    const res = await request(app).delete(`/api/applications/${doc._id}`);
    expect(res.status).toBe(204);
    expect(await Application.countDocuments()).toBe(0);
  });

  it('updates priority to High', async () => {
    const doc = await Application.create({ company: 'TestCo', role: 'Dev' });
    const docId = doc._id;
    const res = await request(app).put(`/api/applications/${docId}`).send({ priority: 'High' });
    expect(res.status).toBe(200);
    expect(res.body.priority).toBe('High');
  });
});
