import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import React from "react";

type MetricType = "temperature" | "humidity" | "wind" | "precipitation";

type CardResumeProps = {
  value: number;
  title: string;
  span: string;
  icon: React.ReactNode;
  type: MetricType;
};

const UNITS: Record<MetricType, string> = {
  temperature: "°C",
  humidity: "%",
  wind: "km/h",
  precipitation: "mm",
};

const CardResume = ({ value, icon, span, title, type }: CardResumeProps) => {
  return (
    <Card className="shadow-soft hover:shadow-medium transition-smooth">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-primary">
          {value} {UNITS[type]}
        </div>
        <p className="text-xs text-muted-foreground mt-1">{span}</p>
      </CardContent>
    </Card>
  );
};

export default CardResume;
