import React from 'react';
import { useApp } from '../../context/AppContext';
import { Settings, LogOut, User, Wrench } from 'lucide-react';

const Header: React.FC = () => {
  const { currentUser, company, logout } = useApp();

  return (
    <header className="bg-white border-b border-gray-200 px-3 sm:px-6 py-3 sm:py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 sm:space-x-4">
          <div className="flex items-center space-x-1 sm:space-x-2">
            <Wrench className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-gray-900">
                {company?.name || 'Repair Shop'}
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 hidden sm:block">Work Order Management</p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-4">
          <div className="flex items-center space-x-1 sm:space-x-2 hidden sm:flex">
            {currentUser?.profilePicture ? (
              <img 
                src={currentUser.profilePicture} 
                alt="Profile" 
                className="h-8 w-8 rounded-full"
              />
            ) : (
              <User className="h-5 w-5 text-gray-400" />
            )}
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{currentUser?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{currentUser?.role.replace('_', ' ')}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-1 sm:space-x-2">
            <button className="p-1.5 sm:p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
              <Settings className="h-5 w-5" />
            </button>
            <button
              onClick={async () => {
                // Silent logout with automatic download - no confirmation needed
                await logout();
              }}
              className="p-1.5 sm:p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;