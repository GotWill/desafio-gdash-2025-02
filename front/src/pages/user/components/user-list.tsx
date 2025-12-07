import {
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { TableCell, TableRow } from "@/components/ui/table";
import { Pencil, Trash2 } from "lucide-react";
import { User } from "@/types/user";
import { useState } from "react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import UpsertUserForm from "./upsert-user-form";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

type Props = {
  user: User;
  handleDelete: (id: string) => void;
};

const UserList = ({ user, handleDelete }: Props) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <TableRow key={user._id} className="hover:bg-muted/30 transition-smooth">
      <TableCell className="font-medium">{user.name}</TableCell>
      <TableCell>{user.email}</TableCell>
      <TableCell>
        {formatDistanceToNow(user.createdAt, { locale: ptBR })}
      </TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                className="hover:bg-primary/10 hover:text-primary"
              >
                <Pencil className="w-4 h-4" />
              </Button>
            </DialogTrigger>
            <UpsertUserForm
              isOpen={isOpen}
              user={user}
              isClose={() => setIsOpen(false)}
            />
          </Dialog>
          <AlertDialog>
            <AlertDialogTrigger>
              <Trash2 className="w-4 h-4" />
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta ação é permanente e não poderá ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction  onClick={() => handleDelete(user._id)}>
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </TableCell>
    </TableRow>
  );
};

export default UserList;
