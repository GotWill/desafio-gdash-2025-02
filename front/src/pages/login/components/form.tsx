import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useAuthContext } from "@/context/auth";
import { userService } from "@/services/user";
import { AuthLogin } from "@/types/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { Lock, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import z from "zod";

const FormSchema = z.object({
  email: z.string().email({ message: "email invalido" }),
  password: z.string().min(6, { message: "No minimo 6 caracteres" }),
});

export const FormLogin = () => {
  const navigate = useNavigate();

  type FormSchema = z.infer<typeof FormSchema>;

  const { addUser } = useAuthContext();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormSchema>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationKey: ["login"],
    mutationFn: async (data: FormSchema) => {
      const { email, password } = data;
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const response = await userService.login({ email, password });
      return response.data;
    },
  });

  const handleLogin = (data: FormSchema) => {
    mutate(data, {
      onSuccess: (data: AuthLogin) => {
        addUser(data);
        localStorage.setItem("accessToken", data.accessToken);
        navigate("/dashboard");
      },

      onError: (error: AxiosError) => {
        if (error.status === 400) {
          toast.error(
            "Email ou senha incorretos. Verifique os dados e tente novamente."
          );
          return;
        }

        toast.error(
          "Ops! Ocorreu um erro inesperado. Por favor, tente novamente em alguns instantes."
        );
        localStorage.removeItem("accessToken");
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(handleLogin)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-medium">
          Email
        </Label>
        <div className="relative">
          <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
          <Input
            type="email"
            placeholder="seu@email.com"
            {...register("email")}
            className="pl-10 h-11"
          />
        </div>
        {errors.email?.message && (
          <span className="text-red-600 font-bold">{errors.email.message}</span>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password" className="text-sm font-medium">
          Senha
        </Label>
        <div className="relative">
          <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
          <Input
            type="password"
            placeholder="••••••••"
            className="pl-10 h-11"
            {...register("password")}
          />
        </div>
        {errors.password?.message && (
          <span className="text-red-600 font-bold mt-2">
            {errors.password.message}
          </span>
        )}
      </div>

      <Button
        type="submit"
        className="w-full h-11 text-base font-medium shadow-soft"
        disabled={isPending}
      >
        {isPending ? (
          <>
            <Spinner /> Entrando...
          </>
        ) : (
          "Entrar"
        )}
      </Button>
    </form>
  );
};
