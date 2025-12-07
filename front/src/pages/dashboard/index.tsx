import DashboardLayout from "@/components/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Droplets,
  Wind,
  Thermometer,
  CloudRain,
  Download,
  FileSpreadsheet,
} from "lucide-react";
import { useAuthContext } from "@/context/auth";
import { Navigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { WeatherService } from "@/services/weather";
import { useState } from "react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Weather, WeatherResumeDay } from "@/types/weather";
import CardResume from "./components/card";
import GraficTemperature from "./components/grafic-temperature";
import GraficRain from "./components/grafic-rain";
import { useWeather } from "@/hooks/weather";
import { InsightAi } from "./components/insight-ai";

const Dashboard = () => {
  const [isLoadingExportFile, setIsLoadingExportFile] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiResponse, setAiResponse] = useState("");
  const [hasGenerated, setHasGenerated] = useState(false);
  const [animate, setAnimate] = useState(false);

  const { user, isInitializing } = useAuthContext();

  const { data: weatherData } = useQuery<Weather[]>({
    queryKey: ["weather"],
    queryFn: async () => {
      const response = await WeatherService.get();
      return response;
    },
  });

  const { dataArray, currentOrLatestWeather } = useWeather(weatherData);

  const { mutate } = useMutation({
    mutationKey: ["file"],
    mutationFn: async (format: string) => {
      setIsLoadingExportFile(format);
      const response = await WeatherService.exportFile(format);
      setIsLoadingExportFile("");
      return response;
    },
  });

  const { mutate: handleGenerateInsight, isPending } = useMutation({
    mutationKey: ["insight"],
    mutationFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const response = await WeatherService.getInsights();
      return response;
    },

    onSuccess: (data) => {
      setAnimate(false);
      setAiResponse("");
      setAnimate(true);
      setIsGenerating(true);
      setAiResponse(data);
      setHasGenerated(true);
      setIsGenerating(false);
    },
    onError: (_) => {
      toast.error("Ocorreu um erro inesperado. Tente novamente mais tarde.");
    },
  });

  if (isInitializing) return null;

  if (!user) {
    return <Navigate to="/" />;
  }

  const handleExport = async (format: string) => {
    mutate(format, {
      onSuccess: (data) => {
        const href = window.URL.createObjectURL(data);
        const link = document.createElement("a");
        link.href = href;
        link.setAttribute("download", `weather.${format}`);
        document.body.appendChild(link);
        link.click();
      },
      onError: (_) => {
        toast.error("Erro ao exportar, tente novamente mais tarde");
      },
    });
  };

  const weatherIcons = {
    0: "☀️",

    1: "🌤️",
    2: "⛅",
    3: "☁️",

    45: "🌫️",
    48: "🌫️",

    51: "🌦️",
    53: "🌧️",
    55: "🌧️",

    56: "🥶🌦️",
    57: "🥶🌧️",

    61: "🌧️",
    63: "🌧️",
    65: "🌧️🌧️",

    66: "🥶🌧️",
    67: "🥶🌧️🌧️",

    71: "❄️",
    73: "❄️❄️",
    75: "❄️❄️❄️",

    77: "🌨️",

    80: "🌦️",
    81: "🌧️",
    82: "⛈️🌧️",

    85: "🌨️",
    86: "🌨️🌨️",

    95: "⛈️",

    96: "⛈️🧊",
    99: "⛈️🧊🧊",
  };

  return (
    <DashboardLayout>
      <div className="p-4 lg:p-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold mb-2">
              Dashboard de Clima
            </h1>
            <p className="text-muted-foreground text-lg">
              Dados meteorológicos em tempo real
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => handleExport("csv")}
              variant="outline"
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">
                {" "}
                {isLoadingExportFile === "csv" ? "Baixando..." : "Exportar CSV"}
              </span>
            </Button>
            <Button
              onClick={() => handleExport("xlsx")}
              variant="outline"
              className="gap-2"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span className="hidden sm:inline">
                {" "}
                {isLoadingExportFile === "xlsx"
                  ? "Baixando..."
                  : "Exportar XLSX"}
              </span>
            </Button>
          </div>
        </div>

        <Card className="shadow-medium gradient-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-slate-400/20 to-gray-500/20 text-xl">
                {weatherIcons[currentOrLatestWeather?.weather_code]}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Localização Atual
                </p>
                <h2 className="text-2xl font-bold">
                  {currentOrLatestWeather?.location_name}
                </h2>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <CardResume
            title="Temperatura"
            span={`Sensação ${currentOrLatestWeather?.apparent_temperature}`}
            icon={<Thermometer className="w-4 h-4" />}
            value={currentOrLatestWeather?.temperature_2m}
            type="temperature"
          />

          <CardResume
            title="Umidade"
            span={`Relativa do ar`}
            icon={<Droplets className="w-4 h-4" />}
            value={currentOrLatestWeather?.relative_humidity_2m}
            type="humidity"
          />

          <CardResume
            title="Vento"
            span={`Velocidade a 10m`}
            icon={<Wind className="w-4 h-4" />}
            value={currentOrLatestWeather?.wind_speed_10m}
            type="wind"
          />

          <CardResume
            title="Precipitação"
            span={`Probabilidade: ${currentOrLatestWeather?.precipitation_probability}%`}
            icon={<CloudRain className="w-4 h-4" />}
            value={currentOrLatestWeather?.rain}
            type="precipitation"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Thermometer className="w-5 h-5 text-primary" />
                Temperatura ao Longo do Tempo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <GraficTemperature date={dataArray} />
            </CardContent>
          </Card>

          {/* Rain Probability Chart */}
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CloudRain className="w-5 h-5 text-primary" />
                Probabilidade de Chuva ao Longo do Tempo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <GraficRain date={dataArray} />
            </CardContent>
          </Card>
        </div>

        {/* Daily Summary Table */}
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-primary" />
              Resumo Diário
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead className="text-right">Temp. Máx</TableHead>
                    <TableHead className="text-right">Temp. Mín</TableHead>
                    <TableHead className="text-right">Temp. med</TableHead>
                    <TableHead className="text-right"> Prob. Chuva</TableHead>
                    <TableHead className="text-right">
                      Velocidade do vento
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dataArray.map((day: WeatherResumeDay, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{day.date}</TableCell>
                      <TableCell className="text-right">
                        {day.max_temperature}°C
                      </TableCell>
                      <TableCell className="text-right">
                        {day.min_temperature}°C
                      </TableCell>
                      <TableCell className="text-right">
                        {day.medium_temperature.toFixed(1)}°C
                      </TableCell>
                      <TableCell className="text-right">
                        {day.precipitation_probability}%
                      </TableCell>
                      <TableCell className="text-right">
                        {day.wind_speed_10m}km/h
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* AI Insights Section */}
        <InsightAi
          animate={animate}
          hasGenerated={hasGenerated}
          aiResponse={aiResponse}
          isGenerating={isGenerating}
          isPending={isPending}
          onClick={handleGenerateInsight}
        />
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
