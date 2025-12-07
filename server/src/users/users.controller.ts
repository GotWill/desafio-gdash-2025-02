import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { UserType, UserTypeWithId } from './types/user';
import { CreateUserDto, UpdateUserDto } from './dtos/user';
import { AuthGuard } from 'src/auth/auth.guard';
import express from 'express';
import { AuthService } from 'src/auth/auth.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('users')
@Controller('users')
@UseGuards(AuthGuard)
export class UsersController {
  constructor(
    private readonly user: UserService,
    private authService: AuthService,
  ) {}

  @Post()
  @HttpCode(201)
  async create(@Body() user: CreateUserDto): Promise<UserType> {
    return await this.user.create(user);
  }
  @Get()
  async findAll(@Req() req: express.Request): Promise<UserType[]> {
    const authorizationHeader = req.headers.authorization;

    if (!authorizationHeader) {
      throw new UnauthorizedException();
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [_, token] = authorizationHeader.split(' ');

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const { email }: UserTypeWithId = await this.authService.decode(token);

    return await this.user.findAll(email);
  }

  @Put(':id')
  async edit(
    @Param('id') id: string,
    @Body() user: UpdateUserDto,
  ): Promise<any> {
    return await this.user.update(id, user);
  }

  @Delete(':id')
  @HttpCode(204)
  async delete(@Param('id') id: string): Promise<void> {
    await this.user.delete(id);
  }
}
