import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { WorkOrder } from '../../types';
import { CheckCircle, Wrench, LogOut } from 'lucide-react';
import SignaturePad from '../Common/SignaturePad';

const CustomerSignatureView: React.FC = () => {
  const { workOrders, updateWorkOrder, company, logout } = useApp();
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrder | null>(null);
  const [showSignaturePad, setShowSignaturePad] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Get work orders that need customer approval
  const pendingApprovalOrders = workOrders.filter(wo => 
    wo.status === 'created' && 
    (!wo.customerApprovalStatus || wo.customerApprovalStatus === 'pending')
  );

  const handleApproval = (signature: string) => {
    if (!selectedWorkOrder) return;

    updateWorkOrder(selectedWorkOrder.id, {
      customerSignature: signature,
      customerApprovalStatus: 'approved',
      customerApprovalDate: new Date().toISOString(),
      termsAccepted,
      status: 'in_progress',
    });
    
    setShowSignaturePad(false);
    setSelectedWorkOrder(null);
    setTermsAccepted(false);
    alert('Work order approved successfully!');
  };

  const startApproval = (workOrder: WorkOrder) => {
    if (!termsAccepted) {
      alert('Please accept the terms and conditions first.');
      return;
    }
    setSelectedWorkOrder(workOrder);
    setShowSignaturePad(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-8">
        {/* Back to Login Button */}
        <div className="absolute top-2 right-2 sm:top-4 sm:right-4">
          <button
            onClick={logout}
            className="flex items-center px-2 py-1 sm:px-4 sm:py-2 bg-white text-gray-600 rounded-lg shadow-md hover:bg-gray-50 transition-colors text-sm"
          >
            <LogOut className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Back to Login</span>
            <span className="sm:hidden">Login</span>
          </button>
        </div>

        {/* Header */}
        <div className="text-center mb-6 sm:mb-8 pt-12 sm:pt-0">
          <div className="mx-auto h-12 w-12 sm:h-16 sm:w-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <Wrench className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
          </div>
          <h1 className="text-xl sm:text-3xl font-bold text-gray-900 mb-2">
            {company?.name || 'Auto Repair Shop'}
          </h1>
          <p className="text-base sm:text-lg text-gray-600">Customer Signature Station</p>
        </div>

        {/* Work Orders for Approval */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-8">
            {pendingApprovalOrders.length === 0 ? (
              <div className="text-center py-8 sm:py-12">
                <CheckCircle className="h-12 w-12 sm:h-16 sm:w-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">All Set!</h3>
                <p className="text-gray-600">No work orders are waiting for approval.</p>
              </div>
            ) : (
              <div className="space-y-4 sm:space-y-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                  Please Review Your Information
                </h2>

                {pendingApprovalOrders.map((workOrder) => (
                  <div key={workOrder.id} className="border border-gray-200 rounded-xl p-3 sm:p-6">
                    <div className="mb-4 sm:mb-6">
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">
                        Work Order #WO-{workOrder.workOrderNumber}
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
                        {/* Customer Information */}
                        <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                          <h4 className="font-semibold text-gray-900 mb-3">Customer Information</h4>
                          <div className="space-y-2 text-sm">
                            <div><span className="font-medium">Company:</span> {workOrder.customer.companyName}</div>
                            <div><span className="font-medium">Authorized Person:</span> {workOrder.customer.authorizedPerson}</div>
                            <div><span className="font-medium">Contact:</span> {workOrder.customer.contactNumber}</div>
                            {workOrder.customer.email && (
                              <div><span className="font-medium">Email:</span> {workOrder.customer.email}</div>
                            )}
                            {workOrder.customer.address && (
                              <div><span className="font-medium">Address:</span> {workOrder.customer.address}</div>
                            )}
                            {workOrder.customer.vehicleDroppedBy && (
                              <div><span className="font-medium">Vehicle Dropped By:</span> {workOrder.customer.vehicleDroppedBy}</div>
                            )}
                            {workOrder.customer.vehicleDroppedByContact && (
                              <div><span className="font-medium">Drop-off Contact:</span> {workOrder.customer.vehicleDroppedByContact}</div>
                            )}
                          </div>
                        </div>

                        {/* Vehicle Information */}
                        <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                          <h4 className="font-semibold text-gray-900 mb-3">Vehicle Information</h4>
                          <div className="space-y-2 text-sm">
                            <div><span className="font-medium">VIN:</span> {workOrder.vehicle.vinNumber}</div>
                            <div><span className="font-medium">Unit Number:</span> {workOrder.vehicle.unitNumber}</div>
                            <div><span className="font-medium">License Plate:</span> {workOrder.vehicle.licensePlate}</div>
                            <div>
                              <span className="font-medium">
                                {workOrder.vehicle.readingType === 'odometer' ? 'Odometer' : 'Engine Hours'}:
                              </span> {workOrder.vehicle.odometerReading}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Service Requested */}
                      <div className="bg-gray-50 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
                        <h4 className="font-semibold text-gray-900 mb-3">Service Requested</h4>
                        <p className="text-sm text-gray-700">{workOrder.serviceRequested}</p>
                      </div>

                      {/* Terms and Conditions */}
                      {company?.termsAndConditions && (
                        <div className="bg-gray-50 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
                          <h4 className="font-semibold text-gray-900 mb-3">Terms & Conditions</h4>
                          <div className="max-h-24 sm:max-h-32 overflow-y-auto text-sm text-gray-700 mb-4 p-2 sm:p-3 bg-white rounded border">
                            {company.termsAndConditions}
                          </div>
                          <label className="flex items-start">
                            <input
                              type="checkbox"
                              checked={termsAccepted}
                              onChange={(e) => setTermsAccepted(e.target.checked)}
                              className="mr-2 sm:mr-3 mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                            <span className="text-sm font-medium text-gray-900">
                              I have read and agree to the terms and conditions above
                            </span>
                          </label>
                        </div>
                      )}

                      {/* Signature Button */}
                      <div className="text-center">
                        <button
                          onClick={() => startApproval(workOrder)}
                          disabled={!termsAccepted}
                          className={`px-4 sm:px-8 py-2 sm:py-3 rounded-lg font-medium text-white transition-colors text-sm sm:text-base ${
                            termsAccepted 
                              ? 'bg-green-600 hover:bg-green-700' 
                              : 'bg-gray-400 cursor-not-allowed'
                          }`}
                        >
                          {termsAccepted ? 'Sign to Approve Work Order' : 'Please Accept Terms First'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Digital Signature Pad */}
      {showSignaturePad && selectedWorkOrder && (
        <SignaturePad
          onSave={handleApproval}
          onCancel={() => {
            setShowSignaturePad(false);
            setSelectedWorkOrder(null);
          }}
          authorizedPerson={selectedWorkOrder.customer.authorizedPerson}
        />
      )}
    </div>
  );
};

export default CustomerSignatureView;