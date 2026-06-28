import React from 'react';
import AdminLayout from '../layouts/AdminLayout';
import { AdminContent } from '../components/admin/AdminContent';

interface AdminRouterProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cmsName: string;
  onLogout: () => void;
  editQuestionId: string | null;
  setEditQuestionId: (id: string | null) => void;
}

export const AdminRouter: React.FC<AdminRouterProps> = ({ 
  activeTab, 
  setActiveTab, 
  cmsName, 
  onLogout,
  editQuestionId,
  setEditQuestionId
}) => {
  return (
    <AdminLayout 
      cmsName={cmsName} 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      onLogout={onLogout}
    >
      <AdminContent 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        editQuestionId={editQuestionId}
        setEditQuestionId={setEditQuestionId}
      />
    </AdminLayout>
  );
};
