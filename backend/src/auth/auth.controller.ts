import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  Res,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import { GitHubAuthGuard } from './guards/github-auth.guard';
import { AuthenticatedGuard } from './guards/authenticated.guard';
import { UserResponseDto } from '../users/dto/user-response.dto';
import type { Response } from 'express';
import { Public } from '../common/decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() registerDto: RegisterDto) {
    const result = await this.authService.register(registerDto);
    return {
      ...result,
      message: 'User registered successfully',
    };
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Request() req: { user: any }) {
    // User is already authenticated by LocalAuthGuard
    // req.user is set by Passport after successful authentication
    const result = await this.authService.generateTokenForOAuthUser(req.user);
    return {
      ...result,
      message: 'Login successful',
    };
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout() {
    // With JWT, logout is handled client-side by removing the token
    // No server-side session to destroy
    // Public endpoint so expired tokens can still logout
    return {
      message: 'Logout successful',
    };
  }

  @UseGuards(AuthenticatedGuard)
  @Get('me')
  @HttpCode(HttpStatus.OK)
  getCurrentUser(@Request() req: { user: any }): UserResponseDto {
    // req.user is set by AuthenticatedGuard (JWT) from JWT token
    return new UserResponseDto(req.user);
  }

  @Public()
  @Get('google')
  @UseGuards(GoogleAuthGuard)
  async googleAuth() {
    // Initiates Google OAuth flow
  }

  @Public()
  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  async googleAuthCallback(
    @Request() req: { user: any },
    @Res() res: Response,
  ) {
    // User is authenticated by GoogleAuthGuard
    const result = await this.authService.generateTokenForOAuthUser(req.user);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
    // Redirect to frontend with token in query parameter
    res.redirect(
      `${frontendUrl}/auth/callback?token=${result.access_token}&provider=google`,
    );
  }

  @Public()
  @Get('github')
  @UseGuards(GitHubAuthGuard)
  async githubAuth() {
    // Initiates GitHub OAuth flow
  }

  @Public()
  @Get('github/callback')
  @UseGuards(GitHubAuthGuard)
  async githubAuthCallback(
    @Request() req: { user: any },
    @Res() res: Response,
  ) {
    // User is authenticated by GitHubAuthGuard
    const result = await this.authService.generateTokenForOAuthUser(req.user);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
    // Redirect to frontend with token in query parameter
    res.redirect(
      `${frontendUrl}/auth/callback?token=${result.access_token}&provider=github`,
    );
  }
}
