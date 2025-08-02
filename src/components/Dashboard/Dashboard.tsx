import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { FileText, Users, Wrench, CheckCircle, Clock, AlertTriangle, Search } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { workOrders, customers, users, currentUser } = useApp();
  const [vehicleSearchTerm, setVehicleSearchTerm] = useState('');
  const [showVehicleSearch, setShowVehicleSearch] = useState(false);

  const getStats = () => {
    const totalWorkOrders = workOrders.length;
    const completedWorkOrders = workOrders.filter(wo => wo.status === 'completed').length;
    const inProgressWorkOrders = workOrders.filter(wo => wo.status === 'in_progress').length;
    const pendingWorkOrders = workOrders.filter(wo => wo.status === 'pending').length;
    const waitingForPartsWorkOrders = workOrders.filter(wo => wo.status === 'waiting_for_parts').length;
    const paidWorkOrders = workOrders.filter(wo => wo.isPaid === true).length;

    return {
      totalWorkOrders,
      completedWorkOrders,
      inProgressWorkOrders,
      pendingWorkOrders,
      waitingForPartsWorkOrders,
      paidWorkOrders,
      totalCustomers: customers.length,
      totalUsers: users.length,
    };
  };

  const stats = getStats();

  const getRecentWorkOrders = () => {
    return workOrders
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  };

  // Filter work orders by vehicle search
  const filteredWorkOrdersByVehicle = workOrders.filter(wo => {
    if (!vehicleSearchTerm) return false;
    const searchLower = vehicleSearchTerm.toLowerCase();
    const searchClean = vehicleSearchTerm.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    return (
      wo.vehicle.vinNumber.toLowerCase().includes(searchLower) ||
      wo.vehicle.vinNumber.slice(-6).includes(vehicleSearchTerm) ||
      wo.vehicle.unitNumber.toLowerCase().includes(searchLower) ||
      wo.vehicle.licensePlate.toLowerCase().includes(searchLower) ||
      wo.vehicle.licensePlate.replace(/[^a-zA-Z0-9]/g, '').toLowerCase().includes(searchClean)
    );
  });

  const statCards = [
    {
      title: 'Total Work Orders',
      value: stats.totalWorkOrders,
      icon: FileText,
      color: 'bg-blue-500',
    },
    {
      title: 'In Progress',
      value: stats.inProgressWorkOrders,
      icon: Clock,
      color: 'bg-yellow-500',
    },
    {
      title: 'Completed',
      value: stats.completedWorkOrders,
      icon: CheckCircle,
      color: 'bg-green-500',
    },
    {
      title: 'Pending',
      value: stats.pendingWorkOrders,
      icon: AlertTriangle,
      color: 'bg-orange-500',
    },
    {
      title: 'Waiting for Parts',
      value: stats.waitingForPartsWorkOrders,
      icon: Clock,
      color: 'bg-red-500',
    },
    {
      title: 'Paid',
      value: stats.paidWorkOrders,
      icon: CheckCircle,
      color: 'bg-emerald-500',
    },
  ];

  if (currentUser?.role === 'admin') {
    statCards.push(
      {
        title: 'Total Customers',
        value: stats.totalCustomers,
        icon: Users,
        color: 'bg-purple-500',
      },
      {
        title: 'Total Users',
        value: stats.totalUsers,
        icon: Users,
        color: 'bg-indigo-500',
      }
    );
  }

  return (
    <div className="p-3 sm:p-6">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome back, {currentUser?.name}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">{card.title}</p>
                  <p className="text-lg sm:text-2xl font-bold text-gray-900">{card.value}</p>
                </div>
                <div className={`${card.color} p-2 sm:p-3 rounded-lg`}>
                  <Icon className="h-4 w-4 sm:h-6 sm:w-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Vehicle Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 mb-6 sm:mb-8">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Quick Vehicle Search</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search vehicles by VIN (last 6 digits), unit number, or license plate..."
            value={vehicleSearchTerm}
            onChange={(e) => {
              setVehicleSearchTerm(e.target.value);
              setShowVehicleSearch(e.target.value.length > 0);
            }}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        {/* Vehicle Search Results */}
        {showVehicleSearch && filteredWorkOrdersByVehicle.length > 0 && (
          <div className="mt-4 space-y-3">
            <h3 className="text-sm font-medium text-gray-700">Found {filteredWorkOrdersByVehicle.length} work order(s):</h3>
            {filteredWorkOrdersByVehicle.slice(0, 5).map((workOrder) => (
              <div key={workOrder.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">WO-{workOrder.workOrderNumber}</p>
                  <p className="text-xs text-gray-600">
                    {workOrder.customer.companyName} | Unit: {workOrder.vehicle.unitNumber}
                  </p>
                  <p className="text-xs text-gray-500">
                    VIN: ...{workOrder.vehicle.vinNumber.slice(-6)} | License: {workOrder.vehicle.licensePlate}
                  </p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  workOrder.status === 'completed' ? 'bg-green-100 text-green-800' :
                  workOrder.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {workOrder.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
            ))}
            {filteredWorkOrdersByVehicle.length > 5 && (
              <p className="text-xs text-gray-500 text-center">
                And {filteredWorkOrdersByVehicle.length - 5} more results...
              </p>
            )}
          </div>
        )}
        
        {showVehicleSearch && vehicleSearchTerm && filteredWorkOrdersByVehicle.length === 0 && (
          <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600">
            No vehicles found matching "{vehicleSearchTerm}"
          </div>
        )}
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="px-3 sm:px-6 py-3 sm:py-4 border-b border-gray-100">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900">Recent Work Orders</h2>
        </div>
        <div className="p-3 sm:p-6">
          {getRecentWorkOrders().length === 0 ? (
            <div className="text-center py-6 sm:py-8">
              <Wrench className="h-8 w-8 sm:h-12 sm:w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No work orders yet</p>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              {getRecentWorkOrders().map((workOrder) => (
                <div key={workOrder.id} className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm sm:text-base font-medium text-gray-900">WO-{workOrder.workOrderNumber}</p>
                    <p className="text-xs sm:text-sm text-gray-600">{workOrder.customer.companyName}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(workOrder.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-medium ${
                    workOrder.status === 'completed' ? 'bg-green-100 text-green-800' :
                    workOrder.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {workOrder.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;