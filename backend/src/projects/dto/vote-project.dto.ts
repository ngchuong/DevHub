import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum VoteDirection {
  UP = 'up',
  DOWN = 'down',
}

export class VoteProjectDto {
  @ApiProperty({
    description: 'Vote direction',
    enum: VoteDirection,
    example: VoteDirection.UP,
  })
  @IsEnum(VoteDirection, {
    message: 'direction must be either "up" or "down"',
  })
  direction: VoteDirection;
}

