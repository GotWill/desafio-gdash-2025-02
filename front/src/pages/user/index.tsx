import DashboardLayout from "@/components/dashboard-layout";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Users as UsersIcon } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { userService } from "@/services/user";
import { User } from "@/types/user";
import { useAuthContext } from "@/context/auth";
import { Navigate } from "react-router-dom";
import AddUserButton from "./components/add-user";
import UserList from "./components/user-list";

const Users = () => {
  const queryClient = useQueryClient();

  const { data: users } = useQuery<User[]>({
    queryKey: ["users"],
    queryFn: async () => {
      const response = await userService.get();
      return response;
    },
  });

  const { mutate } = useMutation({
    mutationKey: ["delete"],
    mutationFn: async (_id: string) => {
      const response = await userService.delete(_id);
      await queryClient.invalidateQueries({ queryKey: ["users"] });
      return response;
    },
  });

  function handleDelete(_id: string) {
    mutate(_id, {
      onSuccess: (data) => {
        console.log(data);
      },
      onError: (error) => {
        console.log(error);
      },
    });
  }

  const { user, isInitializing } = useAuthContext();

  if (isInitializing) return null;
  if (!user) {
    return <Navigate to="/" />;
  }

  return (
    <DashboardLayout>
      <div className="p-4 lg:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shadow-soft">
              <UsersIcon className="w-7 h-7 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold">
                Gerenciar Usuários
              </h1>
              <p className="text-muted-foreground">
                Total de {users?.length} usuários cadastrados
              </p>
            </div>
          </div>

          <AddUserButton />
        </div>

        <div className="rounded-lg border border-border bg-card shadow-medium overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Nome</TableHead>
                  <TableHead className="font-semibold">Email</TableHead>
                  <TableHead className="font-semibold">Data</TableHead>
                  <TableHead className="text-right font-semibold">
                    Ações
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users?.map((user) => (
                  <UserList
                    key={user._id}
                    user={user}
                    handleDelete={handleDelete}
                  />
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Users;
