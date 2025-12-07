import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Weather, WeatherDocument } from '../schema/weather';
import { Model } from 'mongoose';
import { WeatherType, WeatherTypeWithId } from '../types/weather';

@Injectable()
export class WeatherRepositorie {
  constructor(
    @InjectModel(Weather.name) private weatherModel: Model<WeatherDocument>,
  ) {}

  async create(data: WeatherType): Promise<void> {
    await this.weatherModel.insertOne(data);
  }

  async get(): Promise<WeatherTypeWithId[]> {
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    const weather = await this.weatherModel
      .find(
        {
          timestamp: { $gte: lastWeek.toISOString() },
        },
        { __v: 0, createdAt: 0, updatedAt: 0 },
      )
      .lean();
    return weather.map((item) => ({
      ...item,
      _id: item._id.toString(),
    }));
  }
}
