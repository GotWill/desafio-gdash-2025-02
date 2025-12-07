import { Button } from "@/components/ui/button";
import {
  DialogHeader,
  DialogFooter,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { userService } from "@/services/user";
import { CreateUser, UpdateUser, User } from "@/types/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useEffect } from "react";

import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

type UpsertDoctorFormProps = {
  user?: User;
  isOpen: boolean;
  isClose?: () => void;
};

const UpsertUserForm = ({ isOpen, user, isClose }: UpsertDoctorFormProps) => {
  const queryClient = useQueryClient();

  const isEditing = Boolean(user?._id);

  const userSchema = z
    .object({
      name: z.string().nonempty("Nome obrigatório"),
      email: z.string().email("Email inválido"),
      password: z.string().optional(), 
    })
    .refine(
      (data) => {
        if (!isEditing) return !!data.password && data.password.length >= 6;
        return true;
      },
      {
        message: "Mínimo 6 caracteres",
        path: ["password"],
      }
    );

  type schema = z.infer<typeof userSchema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<schema>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      password: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        name: user?.name || "",
        email: user?.email || "",
        password: "",
      });
    }
  }, [user, isOpen, reset]);

  const { mutate: mutateCreateUser } = useMutation({
    mutationKey: [isEditing ? "update_user" : "create_user"],
    mutationFn: async ({ name, email, password }: CreateUser) => {
      if (isEditing) {
        const payload: UpdateUser = { name, email };

        if (password && password.trim() !== "") {
           payload.password = password;
        }

        const response = await userService.update(user._id, payload);
        isClose?.();
        return response;
      }
      const response = await userService.create({
        name,
        email,
        password,
      });
      return response;
    },
  });

  function handleCreateUser(data: CreateUser) {
    mutateCreateUser(data, {
      onSuccess: async (_) => {
        reset({
          name: "",
          email: "",
          password: "",
        });
        toast.success(
          isEditing
            ? "Usuário atualizado com sucesso!"
            : "Usuário criado com sucesso!"
        );
        await queryClient.invalidateQueries({ queryKey: ["users"] });
      },
      onError: (error: AxiosError) => {
        const data = error.response.data as { message: string | undefined };
        if (data?.message === "User already exists") {
          toast.error("E-mail já cadastrado. Tente outro endereço.");
          return;
        }
        toast.error("Ocorreu um erro inesperado. Tente novamente mais tarde.");
      },
    });
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{user ? user.name : "Criar Novo Usuário"} </DialogTitle>
        <DialogDescription>
         {user ? 'Edite os dados do usuário abaixo.' : 'Preencha os dados do novo usuário abaixo.'} 
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit(handleCreateUser)}>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="create-name">Nome</Label>
            <Input placeholder="Nome completo" {...register("name")} />
            {errors.name?.message && (
              <span className="text-red-600 font-bold">
                {errors.name.message}
              </span>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="create-email">Email</Label>
            <Input
              type="email"
              placeholder="email@exemplo.com"
              {...register("email")}
            />
            {errors.email?.message && (
              <span className="text-red-600 font-bold">
                {errors.email.message}
              </span>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="create-password">Senha</Label>
            <Input
              type="password"
              placeholder="••••••••"
              {...register("password")}
            />
            {errors.password?.message && (
              <span className="text-red-600 font-bold">
                {errors.password.message}
              </span>
            )}
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" type="button">
              Cancelar
            </Button>
          </DialogClose>

          <Button type="submit">
            {" "}
            {isEditing ? "Salvar Alterações" : "Criar"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
};

export default UpsertUserForm;
