import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Cloud } from "lucide-react";
import { FormLogin } from "./components/form";

const Login = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="absolute inset-0 gradient-primary opacity-5" />
      <Card className="w-full max-w-md relative shadow-medium">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center shadow-soft">
            <Cloud className="w-8 h-8 text-primary-foreground" />
          </div>
          <CardTitle className="text-3xl">Clima Dashboard</CardTitle>
          <CardDescription className="text-base">
            Entre com suas credenciais para acessar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FormLogin />
        </CardContent>
      </Card>
      <div className="w-full max-w-md mt-2 relative">
        <p className="flex gap-2">
          <strong>e-mail: </strong> admin@example.com
        </p>
        <p className="flex gap-2">
          <strong>senha: </strong>123456
        </p>
      </div>
    </div>
  );
};

export default Login;
