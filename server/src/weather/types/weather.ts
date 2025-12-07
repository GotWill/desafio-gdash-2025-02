export interface WeatherType {
  timestamp: string;
  location_name: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  rain: number;
  wind_speed_10m: number;
  precipitation_probability: number;
  weather_code: number;
}

export interface WeatherTypeWithId extends WeatherType {
  _id: string;
}

export interface WeatherExport {
  keys: string[];
  values: (string | number)[][];
}
