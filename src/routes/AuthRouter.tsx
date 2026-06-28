import React from 'react';
import UserLoginPage from '../pages/auth/UserLoginPage';
import AdminLoginPage from '../pages/auth/AdminLoginPage';

interface AuthRouterProps {
  authView: 'user-login' | 'admin-login';
  setAuthView: (view: 'user-login' | 'admin-login') => void;
  handleAdminLoginSuccess: (token: string) => void;
  handleUserLoginSuccess: (token: string) => void;
}

export const AuthRouter: React.FC<AuthRouterProps> = ({ 
  authView, 
  setAuthView,
  handleAdminLoginSuccess, 
  handleUserLoginSuccess 
}) => {
  if (authView === 'admin-login') {
    return (
      <AdminLoginPage 
        onLoginSuccess={handleAdminLoginSuccess} 
        onNavigateToUserLogin={() => setAuthView('user-login')} 
      />
    );
  }

  return (
    <UserLoginPage 
      onLoginSuccess={handleUserLoginSuccess} 
      onNavigateToAdminLogin={() => setAuthView('admin-login')} 
    />
  );
};
