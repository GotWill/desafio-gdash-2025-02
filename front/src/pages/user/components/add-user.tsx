import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { useState } from "react";
import UpsertUserForm from "./upsert-user-form";

const AddUserButton = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 shadow-soft">
          <Plus className="w-4 h-4" />
          Novo Usuário
        </Button>
      </DialogTrigger>

      <UpsertUserForm isOpen={isOpen}/>
    </Dialog>
  );
};

export default AddUserButton;
