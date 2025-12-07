import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

export type WeatherDocument = HydratedDocument<Weather>;

@Schema()
export class Weather extends Document {
  @Prop({
    required: true,
  })
  timestamp: string;

  @Prop({
    required: true,
  })
  location_name: string;

  @Prop({
    required: true,
  })
  temperature_2m: number;

  @Prop({
    required: true,
  })
  relative_humidity_2m: number;

  @Prop({
    required: true,
  })
  apparent_temperature: number;

  @Prop({
    required: true,
  })
  rain: number;

  @Prop({
    required: true,
  })
  wind_speed_10m: number;

  @Prop({
    required: true,
  })
  precipitation_probability: number;

  @Prop({
    required: true,
  })
  weather_code: number;
}

export const WeatherSchema = SchemaFactory.createForClass(Weather);
