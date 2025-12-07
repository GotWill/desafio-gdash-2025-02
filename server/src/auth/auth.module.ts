import { forwardRef, Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { UserRepositorie } from 'src/users/repositories/user';
import { UsersModule } from 'src/users/users.module';
import { AuthGuard } from './auth.guard';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { WeatherModule } from 'src/weather/weather.module';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: () => ({
        secret: process.env.JWT_SECRET,
        signOptions: { expiresIn: '7D' },
      }),
    }),
    forwardRef(() => UsersModule),
    forwardRef(() => WeatherModule),
  ],
  controllers: [AuthController],
  providers: [AuthService, UserRepositorie, AuthGuard],
  exports: [AuthGuard, JwtModule, AuthService],
})
export class AuthModule {}
