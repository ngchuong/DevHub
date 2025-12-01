import {
  Controller,
  Post,
  Get,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  Res,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiExcludeEndpoint,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import { GitHubAuthGuard } from './guards/github-auth.guard';
import { AuthenticatedGuard } from './guards/authenticated.guard';
import { UserResponseDto } from '../users/dto/user-response.dto';
import type { Response } from 'express';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout user' })
  @ApiResponse({
    status: 200,
    description: 'Logout successful',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Logout successful' },
      },
    },
  })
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
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get current authenticated user' })
  @ApiResponse({
    status: 200,
    description: 'Returns current user information',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getCurrentUser(@Request() req: { user: any }): UserResponseDto {
    // req.user is set by AuthenticatedGuard (JWT) from JWT token
    return new UserResponseDto(req.user);
  }

  @Public()
  @Get('google')
  @UseGuards(GoogleAuthGuard)
  @ApiExcludeEndpoint() // Exclude from Swagger as it redirects to OAuth provider
  async googleAuth() {
    // Initiates Google OAuth flow
  }

  @Public()
  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  @ApiExcludeEndpoint() // Exclude from Swagger as it redirects to frontend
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
  @ApiExcludeEndpoint() // Exclude from Swagger as it redirects to OAuth provider
  async githubAuth() {
    // Initiates GitHub OAuth flow
  }

  @Public()
  @Get('github/callback')
  @UseGuards(GitHubAuthGuard)
  @ApiExcludeEndpoint() // Exclude from Swagger as it redirects to frontend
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
