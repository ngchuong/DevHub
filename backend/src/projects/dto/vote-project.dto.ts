import { IsEnum } from 'class-validator';

export enum VoteDirection {
  UP = 'up',
  DOWN = 'down',
}

export class VoteProjectDto {
  @IsEnum(VoteDirection, {
    message: 'direction must be either "up" or "down"',
  })
  direction: VoteDirection;
}

