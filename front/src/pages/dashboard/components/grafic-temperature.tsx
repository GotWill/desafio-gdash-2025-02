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

type GraficTemperatureProps = {
  date: Grafic[];
};

const GraficTemperature = ({ date }: GraficTemperatureProps) => {
  return (
    <div>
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
            label={{ value: "°C", angle: -90, position: "insideLeft" }}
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
            dataKey="max_temperature"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            name="Temperatura"
            dot={{ fill: "hsl(var(--primary))" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default GraficTemperature;
