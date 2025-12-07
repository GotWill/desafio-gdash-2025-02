import { protectedApi, publicApi } from "@/lib/api";
import { CreateUser, Login, UpdateUser } from "@/types/user";

export const userService = {
  login: async (data: Login) => {
    const response = await publicApi.post("/auth/login", data);
    return response;
  },

  get: async () => {
    const response = await protectedApi.get("/users");
    return response.data;
  },

  delete: async (_id: string) => {
    const response = await protectedApi.delete(`/users/${_id}`);
    return response.data;
  },

  create: async (user: CreateUser) => {
    const response = await protectedApi.post("/users", user);
    return response.data;
  },

  update: async (id: string, user: UpdateUser) => {
    const response = await protectedApi.put(`/users/${id}`, user);
    return response.data;
  },

  me: async () => {
    const response = await protectedApi.get("/auth/me");
    return response.data;
  },
};
