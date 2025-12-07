import { forwardRef, Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UserRepositorie } from './repositories/user';
import { UserService } from './user.service';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schema/user.schema';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    forwardRef(() => AuthModule),
  ],
  controllers: [UsersController],
  providers: [UserRepositorie, UserService],
  exports: [UserRepositorie, UserService, MongooseModule],
})
export class UsersModule {}
