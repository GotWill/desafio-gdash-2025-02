/* eslint-disable react-refresh/only-export-components */
import { userService } from "@/services/user";
import { User } from "@/types/user";
import { createContext, useContext, useEffect, useState } from "react";

interface Auth {
  user: User;
  addUser: (user: User) => void;
  isInitializing: boolean;
  logout: () => void;
}

const AuthConext = createContext({} as Auth);

export const useAuthContext = () => useContext(AuthConext);

export const AuthConextProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  function addUser(user: User) {
    setUser(user);
  }

  function logout() {
    setUser(null);
    localStorage.removeItem("accessToken");
  }
  useEffect(() => {
    async function init() {
      try {
        setIsInitializing(true);
        const token = localStorage.getItem("accessToken");
        if (!token) return;
        const response = await userService.me();
        setUser(response);
      } catch (_) {
        setUser(null);
        localStorage.removeItem("accessToken");
      } finally {
        setIsInitializing(false);
      }
    }

    init();
  }, []);

  return (
    <AuthConext.Provider
      value={{
        user,
        addUser,
        isInitializing,
        logout,
      }}
    >
      {children}
    </AuthConext.Provider>
  );
};
