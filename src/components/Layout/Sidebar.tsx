import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Home, 
  FileText, 
  Users, 
  Settings, 
  Wrench,
  UserCheck,
  Building
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { currentUser } = useApp();

  const getMenuItems = () => {
    const baseItems = [
      { id: 'dashboard', label: 'Dashboard', icon: Home },
      { id: 'work-orders', label: 'Work Orders', icon: FileText },
    ];

    if (currentUser?.role === 'admin') {
      return [
        ...baseItems,
        { id: 'users', label: 'User Management', icon: Users },
        { id: 'company', label: 'Company Profile', icon: Building },
        { id: 'settings', label: 'Settings', icon: Settings },
      ];
    }

    if (currentUser?.role === 'service_writer') {
      return [
        ...baseItems,
        { id: 'technicians', label: 'Technicians', icon: UserCheck },
        { id: 'customers', label: 'Customers', icon: Users },
      ];
    }

    if (currentUser?.role === 'technician') {
      return [
        { id: 'dashboard', label: 'Dashboard', icon: Home },
        { id: 'work-orders', label: 'Work Orders', icon: FileText },
      ];
    }

    return baseItems;
  };

  const menuItems = getMenuItems();

  return (
    <aside className="bg-gray-50 border-r border-gray-200 w-16 sm:w-64 min-h-screen">
      <nav className="mt-4 sm:mt-8 px-2 sm:px-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-center sm:justify-start px-2 sm:px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                    activeTab === item.id
                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                  title={item.label}
                >
                  <Icon className="h-5 w-5 sm:mr-3" />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;