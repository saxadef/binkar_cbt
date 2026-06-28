import React from 'react';

// ADMIN PAGES
import DashboardPage from '../../pages/admin/DashboardPage';
import UsersPage from '../../pages/admin/UsersPage';
import AdminsPage from '../../pages/admin/AdminsPage';
import BankSoalPage from '../../pages/admin/BankSoalPage';
import InputSoalPage from '../../pages/admin/InputSoalPage';
import ExamBuilderPage from '../../pages/admin/ExamBuilderPage';
import KoreksiUjianPage from '../../pages/admin/KoreksiUjianPage';
import MonitoringPage from '../../pages/admin/MonitoringPage';
import AnnouncementPage from '../../pages/admin/AnnouncementPage';
import LogsPage from '../../pages/admin/LogsPage';
import SettingsPage from '../../pages/admin/SettingsPage';
import LoginSettingsPanel from '../../pages/admin/settings/LoginSettingsPanel';
import ImportSoalPage from '../../pages/admin/ImportSoalPage';
import ImportWordPage from '../../pages/admin/ImportWordPage';
import ImportExcelPage from '../../pages/admin/ImportExcelPage';
import SchedulingPage from '../../pages/admin/SchedulingPage';
import BulkSelectionPage from '../../pages/admin/BulkSelectionPage';
import MediaTestPage from '../../pages/admin/MediaTestPage';

interface AdminContentProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  editQuestionId: string | null;
  setEditQuestionId: (id: string | null) => void;
}

export const AdminContent: React.FC<AdminContentProps> = ({
  activeTab,
  setActiveTab,
  editQuestionId,
  setEditQuestionId,
}) => {
  {/* Render Form Pembuat Soal Khusus Jika Sedang Aktif */}
  if (activeTab === 'bank-soal' && editQuestionId !== null) {
    return (
      <InputSoalPage 
        editQuestionId={editQuestionId} 
        onNavigateBack={() => setEditQuestionId(null)} 
      />
    );
  }

  if (activeTab === 'input-soal-new') {
    return (
      <InputSoalPage 
        editQuestionId={null} 
        onNavigateBack={() => setActiveTab('bank-soal')} 
      />
    );
  }

  return (
    <div className="animate-fade-in">
      {activeTab === 'dashboard' && <DashboardPage />}
      {activeTab === 'users' && <UsersPage />}
      {activeTab === 'admins' && <AdminsPage />}
      {activeTab === 'bank-soal' && (
        <BankSoalPage 
          onNavigateToInputSoal={(qId) => {
            if (qId) {
              setEditQuestionId(qId);
            } else {
              setActiveTab('input-soal-new');
            }
          }} 
        />
      )}
      {activeTab === 'exam-builder' && <ExamBuilderPage />}
      {activeTab === 'import-soal' && <ImportSoalPage setActiveTab={setActiveTab} />}
      {activeTab === 'import-word' && <ImportWordPage />}
      {activeTab === 'import-excel' && <ImportExcelPage />}
      {activeTab === 'scheduling' && <SchedulingPage />}
      {activeTab === 'bulk-selection' && <BulkSelectionPage />}
      {activeTab === 'koreksi' && <KoreksiUjianPage />}
      {activeTab === 'monitoring' && <MonitoringPage />}
      {activeTab === 'announcements' && <AnnouncementPage />}
      {activeTab === 'logs' && <LogsPage />}
      {activeTab === 'settings' && <SettingsPage />}
      {activeTab === 'login-settings' && <LoginSettingsPanel />}
      {activeTab === 'media-test' && <MediaTestPage />}
    </div>
  );
};
