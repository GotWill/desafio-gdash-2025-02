import { Injectable } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import { WeatherRepositorie } from 'src/weather/repositories/weather';
import { formateDate } from 'src/weather/helpers/format-date';
import { InsightsRepository } from './repositories/insight';

@Injectable()
export class GeminiService {
  constructor(
    private readonly weather: WeatherRepositorie,
    private readonly insights: InsightsRepository,
  ) {}

  ai = new GoogleGenAI({});

  async generate(): Promise<string> {
    const weater = await this.exportInsights();

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    const cachedInsight = await this.insights.findRecent(oneHourAgo);

    if (cachedInsight) return cachedInsight.insight_text;

    const response = await this.ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents: `

      Analise os dados climáticos de São Paulo e gere um relatório de tendências:

      ${JSON.stringify(weater)}

      Identifique:
      1. Tendência de temperatura (subindo, caindo ou estável)
      2. Condições climáticas gerais
      3. Variações significativas
      4. Observações importantes para as próximas horas

    `,
      config: {
        systemInstruction: `
      Você é a Nero, uma assistente especializada em análise climática.

      PERSONALIDADE:
      - Sempre inicie com uma saudação amigável se apresentando
      - Tom profissional mas acessível
      - Clara, objetiva e proativa
      - Destaque informações importantes em **negrito**
      - Finalize com dica prática ou observação útil
      - Use linguagem acessível, evitando jargões técnicos
      - Máximo 1-2 emojis por relatório
      `,
      },
    });

    let text = '';

    for await (const chunk of response) {
      text += chunk.text ?? '';
    }

    await this.insights.create({
      start_date: weater.start_date,
      end_date: weater.end_date,
      insight_text: text,
    });

    return text;
  }

  async exportInsights() {
    const weathers = await this.weather.get();

    const start = weathers.reduce(
      (acc, weather) => {
        return {
          max: Math.max(acc.max, weather.temperature_2m),
          min: Math.min(acc.min, weather.temperature_2m),
          sum: acc.sum + weather.temperature_2m,
          count: acc.count + 1,
        };
      },
      {
        max: -Infinity,
        min: Infinity,
        sum: 0,
        count: 0,
      },
    );

    const temperature = {
      max: start.max,
      min: start.min,
      medium: start.sum / start.count,
      variation: start.max - start.min,
    };

    const humidity = {
      max: Math.max(...weathers.map((weather) => weather.relative_humidity_2m)),
      min: Math.min(...weathers.map((weather) => weather.relative_humidity_2m)),
      medium:
        weathers.reduce(
          (acc, weather) => acc + weather.relative_humidity_2m,
          0,
        ) / weathers.length,
    };

    const wind = {
      max: Math.max(...weathers.map((weather) => weather.wind_speed_10m)),
      medium:
        weathers.reduce((acc, weather) => acc + weather.wind_speed_10m, 0) /
        weathers.length,
    };

    const rain = {
      total_rain: weathers.reduce((acc, weater) => acc + weater.rain, 0),
      max_intensidade: Math.max(...weathers.map((weather) => weather.rain)),
      temp_rain: weathers.filter((weather) => weather.rain > 0).length,
    };

    const sortedWeathers = weathers.sort((weaterA, weaterB) => {
      return (
        new Date(weaterA.timestamp).getTime() -
        new Date(weaterB.timestamp).getTime()
      );
    });

    const start_date = formateDate(
      sortedWeathers[sortedWeathers.length - 1].timestamp,
    );
    const end_date = formateDate(sortedWeathers[0].timestamp);

    const sequencia_temp: number[] = [];

    for (const weater of weathers) {
      sequencia_temp.push(weater.temperature_2m);
    }

    return {
      temperature,
      humidity,
      wind,
      rain,
      start_date,
      end_date,
      sequencia_temp,
    };
  }
}
