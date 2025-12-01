import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

/**
 * Custom decorator that combines ApiBearerAuth with the correct security scheme name
 * This ensures consistency across all protected endpoints
 */
export const ApiBearerAuthJWT = () => {
  return applyDecorators(ApiBearerAuth('JWT-auth'));
};
