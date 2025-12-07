export type Weather = {
  _id?: string;
  timestamp?: string;
  location_name: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  rain: number;
  wind_speed_10m: number;
  precipitation_probability: number;
  weather_code: number;
};

export type WeatherResumeDay = {
  _id: string;
  date: string;
  max_temperature: number;
  min_temperature: number;
  medium_temperature: number;
  wind_speed_10m: number;
  precipitation_probability;
};

export type Grafic = {
  date: string;
  max_temperature: number;
  precipitation_probability: number;
};
