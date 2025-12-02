import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  user: any | null;
  login: (creds: any) => Promise<any>;
  register: (creds: any) => Promise<any>;
  checkAuth: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initial check just to see if we have users? 
    // Actually we will treat app as "locked" until login if users exist.
    // Or just simple session state. 
    setIsLoading(false);
  }, []);

  const login = async (creds: any) => {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    const res = await window.electron.authLogin(creds);
    if (res.success) {
      setIsAuthenticated(true);
      setUser(res.user);
    }
    return res;
  };

  const register = async (creds: any) => {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    const res = await window.electron.authRegister(creds);
    if (res.success) {
      setIsAuthenticated(true);
      setUser(res.user);
    }
    return res;
  };
  
  const checkAuth = async () => {
      // Check if any users exist. If not, maybe auto-login or prompt register?
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const res = await window.electron.authCheck();
      return res; // { hasUsers: boolean }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, register, checkAuth, logout }}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
