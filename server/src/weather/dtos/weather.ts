import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateWeather {
  @IsNotEmpty()
  @ApiProperty()
  timestamp: string;

  @IsNotEmpty()
  @ApiProperty()
  location_name: string;

  @IsNotEmpty()
  @ApiProperty()
  temperature_2m: number;

  @IsNotEmpty()
  @ApiProperty()
  relative_humidity_2m: number;

  @IsNotEmpty()
  @ApiProperty()
  apparent_temperature: number;

  @IsNotEmpty()
  @ApiProperty()
  rain: number;

  @IsNotEmpty()
  @ApiProperty()
  wind_speed_10m: number;

  @IsNotEmpty()
  @ApiProperty()
  precipitation_probability: number;

  @IsNotEmpty()
  @ApiProperty()
  weather_code: number;
}
