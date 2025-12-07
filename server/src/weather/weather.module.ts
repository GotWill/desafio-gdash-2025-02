import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WeatherSchema, Weather } from './schema/weather';
import { WeatherController } from './weather.controller';
import { WeatherService } from './weather.service';
import { WeatherRepositorie } from './repositories/weather';
import { AuthModule } from 'src/auth/auth.module';
import { GeminiModule } from 'src/gemini/gemini.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Weather.name, schema: WeatherSchema }]),
    forwardRef(() => AuthModule),
    forwardRef(() => GeminiModule),
  ],
  controllers: [WeatherController],
  providers: [WeatherService, WeatherRepositorie],
  exports: [WeatherService, WeatherRepositorie],
})
export class WeatherModule {}
