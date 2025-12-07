export type User = {
  _id: string;
  name: string;
  email: string;
  createdAt: string
};

export type AuthLogin = User & {
  accessToken: string;
};

export type CreateUser = {
  name: string;
  email: string;
  password: string;
};


export type UpdateUser = {
  name?: string;
  email?: string;
  password?: string;
}

export type Login = {
  email: string;
  password: string;
};
