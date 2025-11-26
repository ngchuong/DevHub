import {
  Body,
  Controller,
  Get,
  Query,
  Param,
  NotFoundException,
  Patch,
  UseGuards,
  Request,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { GetUsersQueryDto } from './dto/get-users-query.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { PaginatedResponseDto } from './dto/paginated-response.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findAll(
    @Query() query: GetUsersQueryDto,
  ): Promise<PaginatedResponseDto<UserResponseDto>> {
    return this.usersService.findAll(query);
  }

  @UseGuards(AuthenticatedGuard)
  @Get('me')
  async getMe(@Request() req: { user: any }): Promise<UserResponseDto> {
    const user = await this.usersService.findOne(req.user.id);
    if (!user) {
      throw new NotFoundException(`User with ID ${req.user.id} not found`);
    }
    return user;
  }

  @UseGuards(AuthenticatedGuard)
  @Patch('me')
  async updateMe(
    @Request() req: { user: any },
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return this.usersService.update(req.user.id, updateUserDto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<UserResponseDto> {
    const user = await this.usersService.findOne(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }
}
