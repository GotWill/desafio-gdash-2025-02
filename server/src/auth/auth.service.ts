import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserRepositorie } from 'src/users/repositories/user';
import { AuthSignType } from './types/auth-sign';
import * as bcrypt from 'bcrypt';
import { AuthSign } from './dto/auth-sign';
import { JwtService } from '@nestjs/jwt';
import { UserTypeWithId } from 'src/users/types/user';

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepositorie: UserRepositorie,
    private jwtService: JwtService,
  ) {}

  async sigIn({ email: emailUser, password }: AuthSignType): Promise<AuthSign> {
    const user = await this.userRepositorie.findEmail(emailUser);

    if (!user) {
      throw new BadRequestException(
        'The email or password you entered is incorrect.',
      );
    }

    const isMacth = await bcrypt.compare(password, user.password);

    if (!isMacth) {
      throw new BadRequestException(
        'The email or password you entered is incorrect.',
      );
    }

    const payload = {
      _id: user._id,
      name: user.name,
      email: user.email,
    };

    return {
      _id: payload._id,
      name: payload.name,
      email: payload.email,
      accessToken: await this.jwtService.signAsync(payload),
    };
  }

  async findById(id: string): Promise<UserTypeWithId | null> {
    return await this.userRepositorie.findById(id);
  }

  async decode(token: string): Promise<any> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const user: UserTypeWithId = await this.jwtService.verifyAsync(token);
      return user;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (_) {
      throw new UnauthorizedException('Token invalid');
    }
  }
}
