import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { GoogleStrategy } from './strategies/google.strategy';
import { GitHubStrategy } from './strategies/github.strategy';
import { UsersModule } from '../users/users.module';
import { JWT_SECRET } from './constants/jwt.constants';

// Helper function to check if OAuth is configured
const isGoogleOAuthConfigured = () => {
  return !!(
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_CLIENT_ID !== '' &&
    process.env.GOOGLE_CLIENT_SECRET !== ''
  );
};

const isGitHubOAuthConfigured = () => {
  return !!(
    process.env.GITHUB_CLIENT_ID &&
    process.env.GITHUB_CLIENT_SECRET &&
    process.env.GITHUB_CLIENT_ID !== '' &&
    process.env.GITHUB_CLIENT_SECRET !== ''
  );
};

// Build providers array conditionally
const buildProviders = () => {
  const providers: any[] = [
    AuthService,
    LocalStrategy,
    JwtStrategy,
  ];

  if (isGoogleOAuthConfigured()) {
    providers.push(GoogleStrategy);
  }

  if (isGitHubOAuthConfigured()) {
    providers.push(GitHubStrategy);
  }

  return providers;
};

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: '7d' }, // Token expires in 7 days
    }),
    UsersModule,
  ],
  controllers: [AuthController],
  providers: buildProviders(),
  exports: [AuthService],
})
export class AuthModule {}
