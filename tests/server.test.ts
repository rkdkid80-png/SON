import {describe,it,expect} from 'vitest';
import request from 'supertest';
import {createServer} from '../src/server.js';

describe('SKINOVA HTTP API',()=>{
 const app=createServer();
 it('reports service health',async()=>{
  const response=await request(app).get('/health');
  expect(response.status).toBe(200);
  expect(response.body).toEqual({ok:true,name:'SKINOVA'});
 });
 it('rejects conversion requests without a photo',async()=>{
  const response=await request(app).post('/api/convert');
  expect(response.status).toBe(400);
  expect(response.body.error).toContain('photo is required');
 });
});
