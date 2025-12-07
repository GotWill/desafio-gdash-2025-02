import { Weather, WeatherResumeDay } from "@/types/weather";
import { format } from "date-fns";

interface DayAccumulator {
  date: string;
  max_temperature: number;
  min_temperature: number;
  sum_temperature: number;
  count: number;
  wind_speed_10m: number;
  precipitation_probability: number;
}

interface GroupedData {
  [date: string]: DayAccumulator;
}

export function useWeather(weather: Weather[]) {
  const weaterData = weather ?? [];

  const dataAgrupeted = weaterData.reduce<GroupedData>(function (
    accumulator,
    weather
  ) {
    const date = format(weather.timestamp, "dd/MM");

    if (!accumulator[date]) {
      accumulator[date] = {
        date,
        max_temperature: weather.temperature_2m,
        min_temperature: weather.temperature_2m,
        sum_temperature: weather.temperature_2m,
        count: 1,
        wind_speed_10m: weather.wind_speed_10m,
        precipitation_probability: weather.precipitation_probability,
      };
    } else {
      accumulator[date].max_temperature = Math.max(
        accumulator[date].max_temperature,
        weather.temperature_2m
      );
      accumulator[date].min_temperature = Math.min(
        accumulator[date].min_temperature,
        weather.temperature_2m
      );

      accumulator[date].sum_temperature += weather.temperature_2m;
      accumulator[date].count += 1;

      accumulator[date].wind_speed_10m = Math.max(
        accumulator[date].wind_speed_10m,
        weather.wind_speed_10m
      );

      accumulator[date].precipitation_probability +=
        weather.precipitation_probability;
    }

    return accumulator;
  },
  {});

  const dataArray: WeatherResumeDay[] = Object.values(dataAgrupeted).map(
    (day) => ({
      _id: day.date,
      date: day.date,
      max_temperature: day.max_temperature,
      min_temperature: day.min_temperature,
      medium_temperature: day.sum_temperature / day.count,
      wind_speed_10m: day.wind_speed_10m,
      precipitation_probability: Math.round(
        day.precipitation_probability / day.count
      ),
    })
  );
  const dateNew = format(new Date(), "dd/MM/yyyy");

  const todayWeather = weaterData.filter((item) => {
    const itemDate = new Date(item.timestamp);
    return format(itemDate, "dd/MM/yyyy") === dateNew;
  });

  const weatherCurrent = todayWeather.find((item) => {
    const weatherDate = new Date(item.timestamp);
    return weatherDate.getHours() >= new Date().getHours();
  });

  const weatherLastDate = [...weaterData].sort((weatherA, weatherB) => {
    return (
      new Date(weatherA.timestamp).getTime() -
      new Date(weatherB.timestamp).getTime()
    );
  });

  const currentOrLatestWeather =
    weatherCurrent ?? weatherLastDate[weatherLastDate.length - 1];

  return {
    dataArray,
    currentOrLatestWeather,
  };
}
