/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { BadRequestException, Injectable } from '@nestjs/common';
import { UserRepositorie } from './repositories/user';
import { UserType } from './types/user';
import { isValidObjectId } from 'mongoose';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(private readonly userRepositorie: UserRepositorie) {}

  async create({ name, email, password }: UserType): Promise<UserType> {
    const userExists = await this.userRepositorie.findEmail(email);

    if (userExists) {
      throw new BadRequestException('User already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    return await this.userRepositorie.create({
      name,
      email,
      password: passwordHash,
    });
  }

  async findAll(email: string): Promise<UserType[]> {
    return await this.userRepositorie.getAll(email);
  }

  async update(id: string, user: UserType): Promise<void> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('Invalid user ID');
    }

    const userExists = await this.userRepositorie.findById(id);

    if (!userExists) {
      throw new BadRequestException('User not found');
    }

    const { name, email, password } = user;

    const dataUpdate: UserType = {
      name,
      email,
      password,
    };

    if (password && password.trim().length > 0) {
      const passwordHash = await bcrypt.hash(password, 10);
      dataUpdate.password = passwordHash;
    }

    await this.userRepositorie.updateUser(dataUpdate, id);
  }

  async delete(id: string): Promise<void> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('Invalid user ID');
    }

    const userExists = await this.userRepositorie.findById(id);

    if (!userExists) {
      throw new BadRequestException('User not found');
    }

    await this.userRepositorie.delete(id);
  }

  async findUser(email: string): Promise<any> {
    return await this.userRepositorie.findEmail(email);
  }
}
