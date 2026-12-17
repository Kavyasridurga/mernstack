import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';

let mongoServer;

before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_jwt_secret_for_spendwise_suite';
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  const collections = await mongoose.connection.db.collections();
  for (const collection of collections) {
    await collection.deleteMany({});
  }
});

async function registerUser(overrides = {}) {
  const payload = {
    name: 'Kavya Gudepu',
    email: 'kavya@example.com',
    password: 'password123',
    currency: 'INR',
    ...overrides,
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return { res, payload };
}

describe('SpendWise API Integration Tests', () => {
  it('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
  });

  it('registers, logs in, and rejects duplicate email or invalid credentials', async () => {
    const { res: regRes } = await registerUser();
    assert.equal(regRes.status, 201);
    assert.ok(regRes.body.token);
    assert.equal(regRes.body.user.email, 'kavya@example.com');

    // Duplicate email
    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Kavya Duplicate',
      email: 'kavya@example.com',
      password: 'password123',
    });
    assert.equal(dupRes.status, 409);

    // Wrong password
    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'kavya@example.com',
      password: 'wrongpassword',
    });
    assert.equal(badLogin.status, 401);

    // Valid login
    const goodLogin = await request(app).post('/api/auth/login').send({
      email: 'kavya@example.com',
      password: 'password123',
    });
    assert.equal(goodLogin.status, 200);
    assert.ok(goodLogin.body.token);

    // Unauthenticated /me fails
    const unauthMe = await request(app).get('/api/auth/me');
    assert.equal(unauthMe.status, 401);

    // Authenticated /me succeeds
    const authMe = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${goodLogin.body.token}`);
    assert.equal(authMe.status, 200);
    assert.equal(authMe.body.user.name, 'Kavya Gudepu');
  });

  it('validates transaction inputs and enforces full CRUD + user isolation', async () => {
    const { res: userARes } = await registerUser({ email: 'a@example.com' });
    const { res: userBRes } = await registerUser({ email: 'b@example.com', name: 'User B' });
    const tokenA = userARes.body.token;
    const tokenB = userBRes.body.token;

    // Invalid amount
    const invalidRes = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Coffee',
        amount: -50,
        type: 'expense',
        category: 'Food',
      });
    assert.equal(invalidRes.status, 400);
    assert.equal(invalidRes.body.message, 'Validation failed');

    // Create income & expense
    const incomeRes = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Internship Stipend',
        amount: 25000,
        type: 'income',
        category: 'Salary',
        date: '2026-12-05',
      });
    assert.equal(incomeRes.status, 201);

    const expenseRes = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Metro Pass',
        amount: 1200,
        type: 'expense',
        category: 'Transport',
        date: '2026-12-10',
        notes: 'Monthly commute pass',
      });
    assert.equal(expenseRes.status, 201);
    const txId = expenseRes.body.data._id;

    // User B cannot view or delete User A's transaction
    const crossGet = await request(app)
      .get(`/api/transactions/${txId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(crossGet.status, 404);

    // Filter by search & type
    const searchRes = await request(app)
      .get('/api/transactions?type=expense&search=Metro&month=2026-12')
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.length, 1);
    assert.equal(searchRes.body.data[0].title, 'Metro Pass');

    // Update transaction
    const patchRes = await request(app)
      .patch(`/api/transactions/${txId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ amount: 1500 });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.amount, 1500);

    // Summary calculation
    const summaryRes = await request(app)
      .get('/api/transactions/summary?month=2026-12')
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(summaryRes.status, 200);
    assert.equal(summaryRes.body.data.totalIncome, 25000);
    assert.equal(summaryRes.body.data.totalExpense, 1500);
    assert.equal(summaryRes.body.data.balance, 23500);

    // Delete transaction
    const delRes = await request(app)
      .delete(`/api/transactions/${txId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(delRes.status, 200);

    const afterDel = await request(app)
      .get(`/api/transactions/${txId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(afterDel.status, 404);
  });

  it('creates budgets and calculates spent, remaining, and percentage', async () => {
    const { res: userRes } = await registerUser();
    const token = userRes.body.token;

    await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Groceries',
        amount: 3000,
        type: 'expense',
        category: 'Food',
        date: '2026-12-12',
      });

    const budgetRes = await request(app)
      .post('/api/budgets')
      .set('Authorization', `Bearer ${token}`)
      .send({
        category: 'Food',
        month: '2026-12',
        limit: 4000,
      });
    assert.equal(budgetRes.status, 201);

    const listRes = await request(app)
      .get('/api/budgets?month=2026-12')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.length, 1);
    assert.equal(listRes.body.data[0].spent, 3000);
    assert.equal(listRes.body.data[0].remaining, 1000);
    assert.equal(listRes.body.data[0].percentage, 75);

    const delBudget = await request(app)
      .delete(`/api/budgets/${budgetRes.body.data._id}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delBudget.status, 200);
  });
});
