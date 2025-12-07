export interface WeatherInsights {
  start_date: string;
  end_date: string;
  insight_text: string;
  createdAt: Date;
}

export interface CreateWeatherInsights {
  start_date: string;
  end_date: string;
  insight_text: string;
}
