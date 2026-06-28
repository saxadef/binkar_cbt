import React, { useState, useEffect } from 'react';
import { AuthRouter } from './AuthRouter';
import { UserRouter } from './UserRouter';
import { AdminRouter } from './AdminRouter';
import { getCmsSettings } from '../config/cms';

type UserRole = 'user' | 'admin' | null;

export const AppRouter: React.FC = () => {
  const [role, setRole] = useState<UserRole>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [authView, setAuthView] = useState<'user-login' | 'admin-login'>('user-login');
  
  // State untuk melacak pengerjaan ujian aktif user
  const [activeExamId, setActiveExamId] = useState<string | null>(null);

  // State untuk transisi ke editor soal manual
  const [editQuestionId, setEditQuestionId] = useState<string | null>(null);

  // State CMS Dinamis
  const [cmsName, setCmsName] = useState('LPKB BINA KARYA');
  const [cmsTitle, setCmsTitle] = useState('CBT LPKB BINA KARYA');

  // Sinkronisasi Kredensial & CMS dari localStorage pada load awal
  useEffect(() => {
    const userToken = localStorage.getItem('cbt_user_token');
    const adminToken = localStorage.getItem('cbt_admin_token');

    if (adminToken) {
      setRole('admin');
      setActiveTab('dashboard');
    } else if (userToken) {
      setRole('user');
    }

    // Load CMS params
    const updateCmsInfo = () => {
      const settings = getCmsSettings();
      setCmsName(settings.websiteName);
      setCmsTitle(settings.tabTitle);
      document.title = settings.tabTitle;
    };

    updateCmsInfo();

    // Dengarkan event kustom jika setelan CMS berubah di SettingsPage
    window.addEventListener('cmsSettingsUpdated', updateCmsInfo);
    return () => window.removeEventListener('cmsSettingsUpdated', updateCmsInfo);
  }, []);

  const handleAdminLoginSuccess = (token: string) => {
    localStorage.setItem('cbt_admin_token', token);
    setRole('admin');
    setActiveTab('dashboard');
  };

  const handleUserLoginSuccess = (token: string) => {
    localStorage.setItem('cbt_user_token', token);
    setRole('user');
  };

  const handleLogout = () => {
    localStorage.removeItem('cbt_admin_token');
    localStorage.removeItem('cbt_user_token');
    setRole(null);
    setActiveExamId(null);
    setAuthView('user-login');
  };

  if (!role) {
    return (
      <AuthRouter 
        authView={authView} 
        setAuthView={setAuthView}
        handleAdminLoginSuccess={handleAdminLoginSuccess} 
        handleUserLoginSuccess={handleUserLoginSuccess}
      />
    );
  }

  if (role === 'user') {
    return (
      <UserRouter 
        activeExamId={activeExamId} 
        setActiveExamId={setActiveExamId}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <AdminRouter 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      cmsName={cmsName} 
      onLogout={handleLogout}
      editQuestionId={editQuestionId}
      setEditQuestionId={setEditQuestionId}
    />
  );
};
