import { protectedApi } from "@/lib/api";

export const WeatherService = {
  exportFile: async (format: string) => {
    const response = await protectedApi.get(`/weather/export?format=${format}`, {
      responseType: "blob",
    });

    return response.data;
  },

  get: async () => {
    const response = await protectedApi.get("/weather");
    return response.data;
  },

  getInsights: async () => {
    const response = await protectedApi.get("/weather/insights");
    return response.data;
  }
};
