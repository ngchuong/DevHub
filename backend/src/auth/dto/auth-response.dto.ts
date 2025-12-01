import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from '../../users/dto/user-response.dto';

export class AuthResponseDto {
  @ApiProperty({
    description: 'User information',
    type: UserResponseDto,
  })
  user: UserResponseDto;

  @ApiProperty({
    description: 'Response message',
    example: 'Login successful',
  })
  message: string;

  constructor(user: UserResponseDto, message: string) {
    this.user = user;
    this.message = message;
  }
}

