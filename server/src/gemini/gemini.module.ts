import { forwardRef, Module } from '@nestjs/common';
import { GeminiService } from './gemini.service';
import { WeatherModule } from 'src/weather/weather.module';
import { MongooseModule } from '@nestjs/mongoose';
import { InsightsSchema, InsightsWeather } from './schema/insights';
import { InsightsRepository } from './repositories/insight';

@Module({
  imports: [
    forwardRef(() => WeatherModule),
    MongooseModule.forFeature([
      {
        name: InsightsWeather.name,
        schema: InsightsSchema,
      },
    ]),
  ],
  providers: [GeminiService, InsightsRepository],
  exports: [GeminiService, InsightsRepository],
})
export class GeminiModule {}
