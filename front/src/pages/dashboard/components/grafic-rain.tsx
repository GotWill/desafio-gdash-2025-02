import { Grafic } from "@/types/weather";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type GraficRainProps = {
  date: Grafic[];
};

const GraficRain = ({date}: GraficRainProps) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={date}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis
          dataKey="date"
          className="text-xs"
          stroke="hsl(var(--muted-foreground))"
        />
        <YAxis
          className="text-xs"
          stroke="hsl(var(--muted-foreground))"
          label={{ value: "%", angle: -90, position: "insideLeft" }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="precipitation_probability"
          stroke="hsl(var(--chart-2))"
          strokeWidth={2}
          name="Prob. Chuva"
          dot={{ fill: "hsl(var(--chart-2))" }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default GraficRain;
