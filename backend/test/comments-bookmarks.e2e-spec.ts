import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

describe('Comments & Bookmarks (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let authToken: string;
  let userId: string;
  let projectId: string;
  let commentId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );

    await app.init();

    prisma = moduleFixture.get<PrismaService>(PrismaService);

    // Create test user
    const hashedPassword = await bcrypt.hash('testpassword123', 10);
    const user = await prisma.user.create({
      data: {
        username: 'commentuser',
        email: 'commentuser@example.com',
        password: hashedPassword,
        provider: 'local',
      },
    });
    userId = user.id;

    // Login to get token
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'commentuser@example.com',
        password: 'testpassword123',
      });

    authToken = loginResponse.body.access_token;

    // Create test project
    const project = await prisma.project.create({
      data: {
        title: 'Comment Test Project',
        description: 'Project for testing comments',
        authorId: userId,
        techStack: ['React'],
      },
    });
    projectId = project.id;
  });

  afterAll(async () => {
    // Cleanup
    await prisma.comment.deleteMany({ where: { projectId } });
    await prisma.bookmark.deleteMany({ where: { projectId } });
    await prisma.project.deleteMany({ where: { id: projectId } });
    await prisma.user.deleteMany({
      where: { email: 'commentuser@example.com' },
    });
    await prisma.$disconnect();
    await app.close();
  });

  describe('Comments', () => {
    describe('POST /comments', () => {
      it('should create a comment', () => {
        return request(app.getHttpServer())
          .post('/comments')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            projectId,
            content: 'This is a test comment',
          })
          .expect(201)
          .expect((res) => {
            expect(res.body).toHaveProperty('id');
            expect(res.body.content).toBe('This is a test comment');
            expect(res.body).toHaveProperty('author');
            commentId = res.body.id;
          });
      });

      it('should fail without authentication', () => {
        return request(app.getHttpServer())
          .post('/comments')
          .send({
            projectId,
            content: 'Test comment',
          })
          .expect(401);
      });

      it('should fail with invalid project id', () => {
        return request(app.getHttpServer())
          .post('/comments')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            projectId: 'non-existent-id',
            content: 'Test comment',
          })
          .expect(404);
      });
    });

    describe('GET /projects/:projectId/comments', () => {
      it('should get project comments', () => {
        return request(app.getHttpServer())
          .get(`/projects/${projectId}/comments`)
          .expect(200)
          .expect((res) => {
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBeGreaterThan(0);
          });
      });

      it('should return empty array for project with no comments', async () => {
        const newProject = await prisma.project.create({
          data: {
            title: 'Empty Comments Project',
            description: 'Description',
            authorId: userId,
            techStack: [],
          },
        });

        const response = await request(app.getHttpServer())
          .get(`/projects/${newProject.id}/comments`)
          .expect(200);

        expect(response.body).toEqual([]);

        await prisma.project.delete({ where: { id: newProject.id } });
      });
    });
  });

  describe('Bookmarks', () => {
    describe('POST /projects/:projectId/bookmark', () => {
      it('should add bookmark', () => {
        return request(app.getHttpServer())
          .post(`/projects/${projectId}/bookmark`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200)
          .expect((res) => {
            expect(res.body.bookmarked).toBe(true);
          });
      });

      it('should remove bookmark if already bookmarked', async () => {
        // First add bookmark
        await request(app.getHttpServer())
          .post(`/projects/${projectId}/bookmark`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        // Then remove it
        const response = await request(app.getHttpServer())
          .post(`/projects/${projectId}/bookmark`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(response.body.bookmarked).toBe(false);
      });

      it('should fail without authentication', () => {
        return request(app.getHttpServer())
          .post(`/projects/${projectId}/bookmark`)
          .expect(401);
      });

      it('should fail with invalid project id', () => {
        return request(app.getHttpServer())
          .post('/projects/non-existent-id/bookmark')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(404);
      });
    });

    describe('GET /bookmarks', () => {
      it('should get user bookmarks', async () => {
        // Add bookmark first
        await request(app.getHttpServer())
          .post(`/projects/${projectId}/bookmark`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        return request(app.getHttpServer())
          .get('/bookmarks')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200)
          .expect((res) => {
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBeGreaterThan(0);
          });
      });
    });

    describe('GET /projects/:projectId/bookmarked', () => {
      it('should check if project is bookmarked', async () => {
        // Add bookmark first
        await request(app.getHttpServer())
          .post(`/projects/${projectId}/bookmark`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        return request(app.getHttpServer())
          .get(`/projects/${projectId}/bookmarked`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200)
          .expect((res) => {
            expect(res.body.bookmarked).toBe(true);
          });
      });
    });
  });
});
