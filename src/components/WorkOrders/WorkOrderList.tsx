import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Eye, Edit, FileText, Search, Filter, Download, ChevronDown } from 'lucide-react';
import WorkOrderDetails from './WorkOrderDetails';
import { downloadAllWorkOrdersPDFs, downloadTodaysWorkOrders } from '../../utils/pdfGenerator';

const WorkOrderList: React.FC = () => {
  const { workOrders, currentUser, company, updateWorkOrder } = useApp();
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isDownloading, setIsDownloading] = useState(false);
  const [statusDropdowns, setStatusDropdowns] = useState<{[key: string]: boolean}>({});

  const filteredWorkOrders = workOrders.filter(wo => {
    const matchesSearch = wo.workOrderNumber.includes(searchTerm) ||
                         wo.customer.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         wo.customer.authorizedPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         wo.vehicle.vinNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         wo.vehicle.vinNumber.slice(-6).includes(searchTerm) ||
                         wo.vehicle.unitNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         wo.vehicle.licensePlate.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         wo.vehicle.licensePlate.replace(/[^a-zA-Z0-9]/g, '').toLowerCase().includes(searchTerm.replace(/[^a-zA-Z0-9]/g, '').toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || wo.status === statusFilter;
    
    // All users can see all work orders
    const matchesTechnician = true;
    
    return matchesSearch && matchesStatus && matchesTechnician;
  });

  if (selectedWorkOrder) {
    return (
      <WorkOrderDetails
        workOrderId={selectedWorkOrder}
        onBack={() => setSelectedWorkOrder(null)}
      />
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-gray-100 text-gray-800';
      case 'waiting_for_parts':
        return 'bg-orange-100 text-orange-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'authorized':
        return 'bg-blue-100 text-blue-800';
      case 'paid':
        return 'bg-emerald-100 text-emerald-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getApprovalStatusColor = (approvalStatus?: string) => {
    switch (approvalStatus) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const handleBulkDownload = async () => {
    if (!currentUser) return;
    
    setIsDownloading(true);
    try {
      await downloadAllWorkOrdersPDFs(filteredWorkOrders, company, currentUser);
    } catch (error) {
      console.error('Error downloading work orders:', error);
      alert('Error downloading work orders. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleTodaysDownload = async () => {
    if (!currentUser) return;
    
    setIsDownloading(true);
    try {
      await downloadTodaysWorkOrders(workOrders, company, currentUser);
    } catch (error) {
      console.error('Error downloading today\'s work orders:', error);
      alert('Error downloading work orders. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleStatusChange = (workOrderId: string, newStatus: string) => {
    const updates: any = { status: newStatus };
    
    // Auto-set paid status when status is changed to 'paid'
    if (newStatus === 'paid') {
      updates.isPaid = true;
      updates.paidDate = new Date().toISOString();
      updates.paidBy = currentUser?.name;
    }
    
    updateWorkOrder(workOrderId, updates);
    setStatusDropdowns(prev => ({ ...prev, [workOrderId]: false }));
  };

  const toggleStatusDropdown = (workOrderId: string) => {
    setStatusDropdowns(prev => ({
      ...prev,
      [workOrderId]: !prev[workOrderId]
    }));
  };

  const getStatusOptions = () => [
    { value: 'pending', label: 'Pending' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'waiting_for_parts', label: 'Waiting for Parts' },
    { value: 'completed', label: 'Completed' },
    { value: 'paid', label: 'Paid' }
  ];

  const canChangeStatus = currentUser?.role === 'service_writer' || currentUser?.role === 'admin';

  return (
    <div className="p-6">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {currentUser?.role === 'technician' ? 'My Work Orders' : 'Work Orders'}
            </h1>
            <p className="text-gray-600">Manage and track work orders</p>
          </div>
          
          {(currentUser?.role === 'service_writer' || currentUser?.role === 'admin') && (
            <div className="flex space-x-3">
              <button
                onClick={handleTodaysDownload}
                disabled={isDownloading}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <Download className="h-4 w-4 mr-2" />
                {isDownloading ? 'Downloading...' : 'Download Today\'s'}
              </button>
              <button
                onClick={handleBulkDownload}
                disabled={isDownloading}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                <Download className="h-4 w-4 mr-2" />
                {isDownloading ? 'Downloading...' : `Download All (${filteredWorkOrders.length})`}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by work order, customer, VIN (last 6 digits), unit number, or license plate..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="waiting_for_parts">Waiting for Parts</option>
              <option value="completed">Completed</option>
              <option value="authorized">Authorized</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        </div>
      </div>

      {/* Work Orders List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        {filteredWorkOrders.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No work orders found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Work Order
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Vehicle
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer Approval
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Payment
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredWorkOrders.map((workOrder) => (
                  <tr key={workOrder.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">WO-{workOrder.workOrderNumber}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="font-medium text-gray-900">{workOrder.customer.companyName}</div>
                        <div className="text-sm text-gray-500">{workOrder.customer.authorizedPerson}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{workOrder.vehicle.unitNumber}</div>
                      <div className="text-sm text-gray-500">{workOrder.vehicle.licensePlate}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getApprovalStatusColor(workOrder.customerApprovalStatus)}`}>
                        {workOrder.customerApprovalStatus === 'approved' ? 'APPROVED' :
                         workOrder.customerApprovalStatus === 'rejected' ? 'REJECTED' :
                         'PENDING'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {canChangeStatus ? (
                        <div className="relative">
                          <button
                            onClick={() => toggleStatusDropdown(workOrder.id)}
                            className="flex items-center px-3 py-1 text-sm bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                          >
                            <span className={`px-2 py-1 rounded-full text-xs font-medium mr-2 ${getStatusColor(workOrder.status)}`}>
                              {workOrder.status.replace('_', ' ').toUpperCase()}
                            </span>
                            <ChevronDown className="h-4 w-4" />
                          </button>
                          
                          {statusDropdowns[workOrder.id] && (
                            <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                              <div className="py-1 flex flex-col">
                                {getStatusOptions().map((option) => (
                                  <button
                                    key={option.value}
                                    onClick={() => handleStatusChange(workOrder.id, option.value)}
                                    className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-50 transition-colors block ${
                                      workOrder.status === option.value ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700'
                                    }`}
                                  >
                                    {option.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(workOrder.status)}`}>
                          {workOrder.status.replace('_', ' ').toUpperCase()}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(workOrder.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        workOrder.isPaid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {workOrder.isPaid ? 'PAID' : 'PENDING'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setSelectedWorkOrder(workOrder.id)}
                          className="flex items-center px-3 py-1 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkOrderList;