import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function LoginView() {
  const { login, register, checkAuth } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [hasUsers, setHasUsers] = useState(true);

  useEffect(() => {
      checkAuth().then((res: any) => {
          setHasUsers(res.hasUsers);
          if (!res.hasUsers) {
              setIsRegistering(true);
          }
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (isRegistering) {
        const res = await register({ username, password });
        if (!res.success) setError(res.error);
    } else {
        const res = await login({ username, password });
        if (!res.success) setError(res.error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-bg-main text-text-main">
      <div className="w-full max-w-sm p-8 bg-bg-sidebar rounded-xl border border-border-subtle shadow-2xl animate-fade-in">
        <div className="flex flex-col items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                <span className="material-symbols-rounded text-white text-2xl">graphic_eq</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">SampleVault</h1>
        </div>
        
        <h2 className="text-xl font-medium mb-6 text-center">{isRegistering ? 'Create Account' : 'Welcome Back'}</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-text-muted mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-bg-main border border-border-subtle rounded-lg px-3 py-2 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-text-muted mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-bg-main border border-border-subtle rounded-lg px-3 py-2 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
              required
            />
          </div>
          
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          
          <button
            type="submit"
            className="w-full bg-accent hover:bg-accent-dim text-white font-medium py-2 rounded-lg transition-colors shadow-lg shadow-accent/20"
          >
            {isRegistering ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        {hasUsers && (
            <div className="mt-6 text-center">
            <button
                onClick={() => { setIsRegistering(!isRegistering); setError(''); }}
                className="text-xs text-text-dim hover:text-text-main underline transition-colors"
            >
                {isRegistering ? 'Already have an account? Sign In' : 'Need an account? Create one'}
            </button>
            </div>
        )}
      </div>
    </div>
  );
}
