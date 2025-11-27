import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { PostsController } from './posts.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { JWT_SECRET } from '../auth/constants/jwt.constants';

@Module({
  imports: [
    PrismaModule,
    JwtModule.register({
      secret: JWT_SECRET,
    }),
  ],
  controllers: [ProjectsController, PostsController],
  providers: [ProjectsService],
  exports: [ProjectsService],
})
export class ProjectsModule {}

