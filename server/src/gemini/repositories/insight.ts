import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InsightsDocument, InsightsWeather } from '../schema/insights';
import { CreateWeatherInsights, WeatherInsights } from '../types/insigth';

@Injectable()
export class InsightsRepository {
  constructor(
    @InjectModel(InsightsWeather.name)
    private weatherInsights: Model<InsightsDocument>,
  ) {}

  async create(data: CreateWeatherInsights): Promise<void> {
    await this.weatherInsights.insertOne(data);
  }

  async findRecent(oneHourAgo: Date): Promise<WeatherInsights | null> {
    return await this.weatherInsights
      .findOne({ createdAt: { $gte: oneHourAgo } })
      .sort({ createdAt: -1 })
      .lean<WeatherInsights>();
  }
}
