import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from '../schema/user.schema';
import { Model } from 'mongoose';
import { UserType, UserTypeWithId } from '../types/user';

@Injectable()
export class UserRepositorie {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(user: UserType): Promise<UserType> {
    const createUser = await this.userModel.insertOne(user);

    return createUser.toObject();
  }

  async getAll(email: string): Promise<UserType[]> {
    return await this.userModel
      .find({ email: { $ne: email } }, { password: 0 })
      .lean<UserType[]>();
  }

  async findEmail(email: string): Promise<UserTypeWithId | null> {
    return await this.userModel.findOne({ email });
  }
  async findById(id: string): Promise<UserTypeWithId | null> {
    return await this.userModel.findOne({ _id: id });
  }

  async updateUser(user: UserType, id: string): Promise<void> {
    await this.userModel.updateOne({ _id: id }, { $set: user });
  }

  async delete(id: string): Promise<void> {
    await this.userModel.deleteOne({ _id: id });
  }
}
