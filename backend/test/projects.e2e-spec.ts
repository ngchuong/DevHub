import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

describe('Projects (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let authToken: string;
  let userId: string;
  let projectId: string;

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

    // Create test user and login
    const hashedPassword = await bcrypt.hash('testpassword123', 10);
    const user = await prisma.user.create({
      data: {
        username: 'projectuser',
        email: 'projectuser@example.com',
        password: hashedPassword,
        provider: 'local',
      },
    });
    userId = user.id;

    // Login to get token
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'projectuser@example.com',
        password: 'testpassword123',
      });

    authToken = loginResponse.body.access_token;
  });

  afterAll(async () => {
    // Cleanup
    await prisma.projectVote.deleteMany({
      where: { projectId },
    });
    await prisma.comment.deleteMany({
      where: { projectId },
    });
    await prisma.bookmark.deleteMany({
      where: { projectId },
    });
    await prisma.project.deleteMany({
      where: { authorId: userId },
    });
    await prisma.user.deleteMany({
      where: {
        email: {
          in: ['projectuser@example.com'],
        },
      },
    });
    await prisma.$disconnect();
    await app.close();
  });

  describe('POST /projects', () => {
    it('should create a project', () => {
      return request(app.getHttpServer())
        .post('/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Test Project',
          description: 'This is a test project',
          techStack: ['React', 'Node.js'],
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.title).toBe('Test Project');
          expect(res.body.techStack).toEqual(['React', 'Node.js']);
          projectId = res.body.id;
        });
    });

    it('should fail without authentication', () => {
      return request(app.getHttpServer())
        .post('/projects')
        .send({
          title: 'Test Project',
          description: 'This is a test project',
        })
        .expect(401);
    });

    it('should fail with invalid data', () => {
      return request(app.getHttpServer())
        .post('/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: '', // Invalid: empty title
          description: 'This is a test project',
        })
        .expect(400);
    });
  });

  describe('GET /projects', () => {
    it('should get user projects', () => {
      return request(app.getHttpServer())
        .get('/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('meta');
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });
  });

  describe('GET /posts', () => {
    it('should get public projects', () => {
      return request(app.getHttpServer())
        .get('/posts')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('meta');
        });
    });

    it('should support pagination', () => {
      return request(app.getHttpServer())
        .get('/posts?currentPage=1&itemsPerPage=10')
        .expect(200)
        .expect((res) => {
          expect(res.body.meta.currentPage).toBe(1);
          expect(res.body.meta.itemsPerPage).toBe(10);
        });
    });

    it('should support search', () => {
      return request(app.getHttpServer())
        .get('/posts?search=Test')
        .expect(200);
    });
  });

  describe('GET /posts/:id', () => {
    it('should get project by id', () => {
      return request(app.getHttpServer())
        .get(`/posts/${projectId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(projectId);
          expect(res.body.title).toBe('Test Project');
        });
    });

    it('should return 404 for non-existent project', () => {
      return request(app.getHttpServer())
        .get('/posts/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /projects/:id', () => {
    it('should update project', () => {
      return request(app.getHttpServer())
        .patch(`/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Updated Project Title',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.title).toBe('Updated Project Title');
        });
    });

    it('should fail if user is not owner', async () => {
      // Create another user
      const hashedPassword = await bcrypt.hash('password123', 10);
      const otherUser = await prisma.user.create({
        data: {
          username: 'otheruser',
          email: 'otheruser@example.com',
          password: hashedPassword,
          provider: 'local',
        },
      });

      // Login as other user
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'otheruser@example.com',
          password: 'password123',
        });

      const otherUserToken = loginResponse.body.access_token;

      // Try to update project
      await request(app.getHttpServer())
        .patch(`/projects/${projectId}`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({
          title: 'Hacked Title',
        })
        .expect(403);

      // Cleanup
      await prisma.user.delete({
        where: { id: otherUser.id },
      });
    });
  });

  describe('POST /posts/:id/vote', () => {
    it('should vote on project', () => {
      return request(app.getHttpServer())
        .post(`/posts/${projectId}/vote`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          direction: 'up',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('upvoteCount');
          expect(res.body).toHaveProperty('downvoteCount');
          expect(res.body.userVote).toBe('up');
        });
    });

    it('should toggle vote if same direction', async () => {
      // Vote again with same direction should remove vote
      const response = await request(app.getHttpServer())
        .post(`/posts/${projectId}/vote`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          direction: 'up',
        })
        .expect(200);

      expect(response.body.userVote).toBeNull();
    });
  });

  describe('DELETE /projects/:id', () => {
    it('should delete project', () => {
      return request(app.getHttpServer())
        .delete(`/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(204);
    });
  });
});
