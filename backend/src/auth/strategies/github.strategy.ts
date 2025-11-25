import { Strategy } from 'passport-github2';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { AuthService } from '../auth.service';

@Injectable()
export class GitHubStrategy extends PassportStrategy(Strategy, 'github') {
  constructor(private readonly authService: AuthService) {
    super({
      clientID: process.env.GITHUB_CLIENT_ID || '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
      callbackURL: process.env.GITHUB_CALLBACK_URL || 'http://localhost:3000/auth/github/callback',
      scope: ['user:email'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: (err: any, user?: any) => void,
  ): Promise<any> {
    try {
      const { id, username, displayName, photos, emails } = profile;
      
      // Try to get email from profile, if not available, fetch from GitHub API
      let email = emails?.[0]?.value;
      
      if (!email && accessToken) {
        try {
          // Fetch email from GitHub API
          const response = await fetch('https://api.github.com/user/emails', {
            headers: {
              Authorization: `token ${accessToken}`,
              Accept: 'application/vnd.github.v3+json',
            },
          });
          
          if (response.ok) {
            const emailData = await response.json();
            const primaryEmail = emailData.find((e: any) => e.primary) || emailData[0];
            email = primaryEmail?.email;
          }
        } catch (error) {
          console.error('Error fetching GitHub email:', error);
        }
      }
      
      // Fallback email if still not available
      if (!email) {
        email = `${username || id}@github.local`;
      }

      const user = {
        provider: 'github',
        providerId: id.toString(),
        email,
        username: username || displayName || `github_${id}`,
        avatarUrl: photos?.[0]?.value,
        githubUrl: username ? `https://github.com/${username}` : undefined,
        accessToken,
      };

      // Find or create user in database
      const dbUser = await this.authService.validateOAuthUser(user);
      done(null, dbUser);
    } catch (error) {
      done(error, null);
    }
  }
}

