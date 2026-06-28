import React from 'react';
import UserDashboard from '../pages/user/UserDashboard';
import ExamPage from '../pages/user/ExamPage';

interface UserRouterProps {
  activeExamId: string | null;
  setActiveExamId: (id: string | null) => void;
  onLogout: () => void;
}

export const UserRouter: React.FC<UserRouterProps> = ({ 
  activeExamId, 
  setActiveExamId, 
  onLogout 
}) => {
  if (activeExamId) {
    return (
      <ExamPage 
        examId={activeExamId} 
        onFinish={() => setActiveExamId(null)} 
      />
    );
  }

  return (
    <UserDashboard 
      onStartExam={(examId) => setActiveExamId(examId)} 
      onLogout={onLogout} 
    />
  );
};
