import { Injectable } from '@nestjs/common';
import { WeatherRepositorie } from './repositories/weather';
import { WeatherType } from './types/weather';
import { utils, write } from 'xlsx';

@Injectable()
export class WeatherService {
  constructor(private readonly weatherRepositorie: WeatherRepositorie) {}

  async create(data: WeatherType): Promise<void> {
    await this.weatherRepositorie.create(data);
  }

  async get(): Promise<WeatherType[]> {
    return await this.weatherRepositorie.get();
  }

  async exportWeather(
    format: 'csv' | 'xlsx',
  ): Promise<{ buffer: Buffer; filename: string }> {
    const weatherData = await this.weatherRepositorie.get();
    const keys = Object.keys(weatherData[0]);

    const values = weatherData.map(
      (obj) => Object.values(obj) as (string | number)[],
    );

    const ws = utils.aoa_to_sheet([keys, ...values]);
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, 'Data');

    const filename = `weather.${format}`;
    const buffer = write(wb, { type: 'buffer', bookType: format }) as Buffer;

    return { buffer, filename };
  }
}
