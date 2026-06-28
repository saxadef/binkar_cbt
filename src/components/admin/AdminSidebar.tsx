import React from 'react';
import { ADMIN_MENU } from '../../config/adminMenu';

interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <div className="w-64 bg-gray-800 text-white min-h-screen p-4">
      <h2 className="text-xl font-bold mb-6">Admin Panel</h2>
      <nav>
        {ADMIN_MENU.map((item) => (
          <button
            key={item.key}
            onClick={() => setActiveTab(item.key)}
            className={`w-full text-left p-2 rounded mb-2 ${
              activeTab === item.key ? 'bg-blue-600' : 'hover:bg-gray-700'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
};
