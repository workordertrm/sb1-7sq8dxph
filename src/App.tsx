import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import LoginForm from './components/Auth/LoginForm';
import Header from './components/Layout/Header';
import Sidebar from './components/Layout/Sidebar';
import Dashboard from './components/Dashboard/Dashboard';
import CompanyProfile from './components/Company/CompanyProfile';
import WorkOrderForm from './components/WorkOrders/WorkOrderForm';
import WorkOrderList from './components/WorkOrders/WorkOrderList';
import UserManagement from './components/Users/UserManagement';
import CustomerSignatureView from './components/Customer/CustomerSignatureView';

const AppContent: React.FC = () => {
  const { currentUser, users } = useApp();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (!currentUser) {
    return <LoginForm />;
  }

  // Special customer signature interface
  if (currentUser.role === 'customer_signature') {
    return <CustomerSignatureView />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'company':
        return <CompanyProfile />;
      case 'work-orders':
        return activeTab === 'work-orders' && window.location.hash === '#new' ? 
          <WorkOrderForm /> : <WorkOrderList />;
      case 'users':
        return <UserManagement />;
      case 'new-work-order':
        return <WorkOrderForm />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="flex-1 min-w-0">
          {renderContent()}
        </main>
      </div>
      
      {/* Floating Action Button for New Work Order */}
      {(currentUser.role === 'service_writer' || currentUser.role === 'admin') && activeTab === 'work-orders' && (
        <button
          onClick={() => setActiveTab('new-work-order')}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 bg-blue-600 text-white p-3 sm:p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-40"
        >
          <svg className="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      )}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;