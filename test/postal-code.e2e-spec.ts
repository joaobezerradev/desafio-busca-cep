import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { join } from 'path';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { NestExpressApplication } from '@nestjs/platform-express';

describe('PostalCode API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    const nestApp = moduleFixture.createNestApplication<NestExpressApplication>();
    nestApp.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
      }),
    );
    nestApp.setBaseViewsDir(join(process.cwd(), 'views'));
    nestApp.setViewEngine('ejs');
    app = nestApp;
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /postal-codes/search-by-radius', () => {
    it('returns 200 and list of ceps when valid cep and raioKm', () => {
      return request(app.getHttpServer())
        .get('/postal-codes/search-by-radius')
        .query({ cep: '01001-000', raioKm: 5 })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('ceps');
          expect(Array.isArray(res.body.ceps)).toBe(true);
        });
    });

    it('returns 400 when cep is missing', () => {
      return request(app.getHttpServer())
        .get('/postal-codes/search-by-radius')
        .query({ raioKm: 5 })
        .expect(400);
    });

    it('returns 400 when raioKm is invalid', () => {
      return request(app.getHttpServer())
        .get('/postal-codes/search-by-radius')
        .query({ cep: '01001-000', raioKm: -1 })
        .expect(400);
    });

    it('returns 404 when origin cep not in database', () => {
      return request(app.getHttpServer())
        .get('/postal-codes/search-by-radius')
        .query({ cep: '99999-999', raioKm: 5 })
        .expect(404);
    });
  });

  describe('GET /', () => {
    it('returns 200 and html for search page', () => {
      return request(app.getHttpServer())
        .get('/')
        .expect(200)
        .expect('Content-Type', /html/);
    });
  });
});
