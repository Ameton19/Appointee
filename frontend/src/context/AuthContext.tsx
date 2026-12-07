
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import api from "../services/api";

import {
  loginUser,
  registerUser,
  googleLoginUser,
  type LoginData,
  type RegisterData,
} from "../services/authService";

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "customer" | "business" | "admin";
  phone?: string;
  profileImage?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (data: LoginData) => Promise<User>;
  register: (data: RegisterData) => Promise<User>;
  googleLogin: (credential: string) => Promise<User>;
  logout: () => void;
  updateUser: (updatedUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const [token, setToken] = useState<string | null>(
    localStorage.getItem("appointeeToken")
  );

  const [loading, setLoading] = useState(true);

  // Restore the user's session when the website loads
  useEffect(() => {
    const restoreSession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUser(response.data.user);
      } catch {
        localStorage.removeItem("appointeeToken");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, [token]);

  // Log in an existing user
  const login = async (data: LoginData): Promise<User> => {
    const response = await loginUser(data);

    localStorage.setItem("appointeeToken", response.token);
    setToken(response.token);
    setUser(response.user);

    return response.user;
  };

  // Register a new user
  const register = async (data: RegisterData): Promise<User> => {
    await registerUser(data);

    const response = await loginUser({
      email: data.email,
      password: data.password,
    });

    localStorage.setItem("appointeeToken", response.token);
    setToken(response.token);
    setUser(response.user);

    return response.user;
  };

  // Login or register using Google
  const googleLogin = async (credential: string): Promise<User> => {
    const response = await googleLoginUser(credential);

    const loggedInUser: User = {
      ...response.user,
      _id: response.user.id || response.user._id,
    };

    localStorage.setItem("appointeeToken", response.token);
    setToken(response.token);
    setUser(loggedInUser);

    return loggedInUser;
  };

  // Log out the current user
  const logout = () => {
    localStorage.removeItem("appointeeToken");
    setToken(null);
    setUser(null);
  };

  // Update logged-in user information
  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        loading,
        login,
        register,
        googleLogin,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Access authentication anywhere in the application
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};
