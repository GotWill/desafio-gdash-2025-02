import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Res,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { CreateWeather } from './dtos/weather';
import { WeatherService } from './weather.service';
import { WeatherType } from './types/weather';
import { AuthGuard } from 'src/auth/auth.guard';
import express from 'express';
import { GeminiService } from 'src/gemini/gemini.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('weather')
@Controller('weather')
export class WeatherController {
  constructor(
    private readonly weather: WeatherService,
    private readonly weatherGemini: GeminiService,
  ) {}

  @Post()
  async create(@Body() weather: CreateWeather): Promise<void> {
    await this.weather.create(weather);
  }

  @UseGuards(AuthGuard)
  @Get()
  async getAll(): Promise<WeatherType[]> {
    return await this.weather.get();
  }

  @UseGuards(AuthGuard)
  @Get('export')
  async export(
    @Query('format') format: 'csv' | 'xlsx',
    @Res({ passthrough: true }) res: express.Response,
  ): Promise<StreamableFile> {
    const { buffer, filename } = await this.weather.exportWeather(format);

    if (format === 'csv') {
      res.set({
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="${filename}"`,
      });
    } else {
      res.set({
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
      });
    }

    return new StreamableFile(buffer);
  }

  @UseGuards(AuthGuard)
  @Get('insights')
  async insightsWeather(): Promise<any> {
    return await this.weatherGemini.generate();
  }
}
