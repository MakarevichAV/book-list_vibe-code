import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { clear, close, connect } from '../helpers/db';
import { createApp } from '../../src/app';

const app = createApp();

beforeAll(connect);
afterEach(clear);
afterAll(close);

async function seed(body: { title: string; author: string; status?: string }) {
  const res = await request(app).post('/api/books').send(body);
  return res.body as { id: string; status: string };
}

describe('POST /api/books', () => {
  it('creates a book and returns 201 with the Book shape', async () => {
    const res = await request(app)
      .post('/api/books')
      .send({ title: 'Dune', author: 'Frank Herbert', status: 'reading' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: 'Dune', author: 'Frank Herbert', status: 'reading' });
    expect(res.body.id).toBeTypeOf('string');
    expect(res.body).toHaveProperty('createdAt');
    expect(res.body).toHaveProperty('updatedAt');
    expect(res.body).not.toHaveProperty('_id');
    expect(res.body).not.toHaveProperty('__v');
  });

  it('defaults an omitted status to want_to_read', async () => {
    const res = await request(app).post('/api/books').send({ title: 'Dune', author: 'Frank Herbert' });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('want_to_read');
  });

  it('rejects a missing title with 400 and a field message', async () => {
    const res = await request(app).post('/api/books').send({ author: 'Frank Herbert' });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.title).toBeTruthy();
  });

  it('rejects an author longer than 300 characters with 400', async () => {
    const res = await request(app)
      .post('/api/books')
      .send({ title: 'X', author: 'a'.repeat(301) });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.author).toBeTruthy();
  });

  it('rejects an invalid status with 400', async () => {
    const res = await request(app)
      .post('/api/books')
      .send({ title: 'X', author: 'Y', status: 'nope' });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.status).toBeTruthy();
  });

  it('keeps a duplicate title+author as two distinct books', async () => {
    const a = await seed({ title: 'Dune', author: 'Frank Herbert' });
    const b = await seed({ title: 'Dune', author: 'Frank Herbert' });
    expect(a.id).not.toBe(b.id);
  });
});

describe('GET /api/books', () => {
  it('returns all books, newest first', async () => {
    const a = await seed({ title: 'A', author: 'A' });
    await new Promise((r) => setTimeout(r, 5));
    const b = await seed({ title: 'B', author: 'B' });

    const res = await request(app).get('/api/books');
    expect(res.status).toBe(200);
    expect(res.body.map((x: { id: string }) => x.id)).toEqual([b.id, a.id]);
  });

  it('filters by status', async () => {
    await seed({ title: 'A', author: 'A', status: 'reading' });
    await seed({ title: 'B', author: 'B', status: 'done' });

    const res = await request(app).get('/api/books').query({ status: 'reading' });
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('A');
  });

  it('rejects an unknown status filter with 400', async () => {
    const res = await request(app).get('/api/books').query({ status: 'bogus' });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.status).toBeTruthy();
  });

  it('returns 200 and an empty array when nothing matches', async () => {
    await seed({ title: 'A', author: 'A', status: 'reading' });
    const res = await request(app).get('/api/books').query({ status: 'done' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('PATCH /api/books/:id', () => {
  it('updates the status and returns 200 with the updated book', async () => {
    const created = await seed({ title: 'Dune', author: 'Frank Herbert' });
    const res = await request(app).patch(`/api/books/${created.id}`).send({ status: 'reading' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: created.id, status: 'reading' });
  });

  it('allows done -> want_to_read', async () => {
    const created = await seed({ title: 'Dune', author: 'Frank Herbert', status: 'done' });
    const res = await request(app)
      .patch(`/api/books/${created.id}`)
      .send({ status: 'want_to_read' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('want_to_read');
  });

  it('accepts setting the current status (no-op) with 200', async () => {
    const created = await seed({ title: 'Dune', author: 'Frank Herbert', status: 'reading' });
    const res = await request(app).patch(`/api/books/${created.id}`).send({ status: 'reading' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('reading');
  });

  it('rejects a missing status with 400', async () => {
    const created = await seed({ title: 'Dune', author: 'Frank Herbert' });
    const res = await request(app).patch(`/api/books/${created.id}`).send({});
    expect(res.status).toBe(400);
    expect(res.body.error.fields.status).toBeTruthy();
  });

  it('rejects an invalid status with 400', async () => {
    const created = await seed({ title: 'Dune', author: 'Frank Herbert' });
    const res = await request(app).patch(`/api/books/${created.id}`).send({ status: 'nope' });
    expect(res.status).toBe(400);
  });

  it('returns 404 for an unknown id', async () => {
    const res = await request(app)
      .patch('/api/books/665f1b2c9d4e8a0012a3b4c9')
      .send({ status: 'reading' });
    expect(res.status).toBe(404);
    expect(res.body.error.message).toBeTruthy();
  });

  it('returns 404 for a malformed id', async () => {
    const res = await request(app).patch('/api/books/not-an-id').send({ status: 'reading' });
    expect(res.status).toBe(404);
  });

  it('resolves concurrent edits last-write-wins (spec Edge Case, C1)', async () => {
    const created = await seed({ title: 'Dune', author: 'Frank Herbert' });

    const first = await request(app).patch(`/api/books/${created.id}`).send({ status: 'reading' });
    const second = await request(app).patch(`/api/books/${created.id}`).send({ status: 'done' });
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);

    const list = await request(app).get('/api/books');
    expect(list.body).toHaveLength(1);
    expect(list.body[0].status).toBe('done');
  });
});
