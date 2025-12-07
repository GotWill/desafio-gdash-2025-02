export interface UserType {
  name: string;
  email: string;
  password: string;
}

export interface UserTypeWithId extends UserType {
  _id: string;
}
