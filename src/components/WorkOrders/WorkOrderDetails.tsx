import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, Edit, Save, Plus, X, FileText, Download, Share2, Mail, MessageCircle } from 'lucide-react';
import { CheckCircle } from 'lucide-react';
import { Part } from '../../types';
import SignaturePad from '../Common/SignaturePad';
import CustomerApprovalPad from '../Common/CustomerApprovalPad';
import { generateWorkOrderPDF } from '../../utils/pdfGenerator';

interface WorkOrderDetailsProps {
  workOrderId: string;
  onBack: () => void;
}

const WorkOrderDetails: React.FC<WorkOrderDetailsProps> = ({ workOrderId, onBack }) => {
  const { workOrders, updateWorkOrder, currentUser, users, company } = useApp();
  const workOrder = workOrders.find(wo => wo.id === workOrderId);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editingWorkOrderNumber, setEditingWorkOrderNumber] = useState(false);
  const [workOrderNumber, setWorkOrderNumber] = useState(workOrder?.workOrderNumber || '');
  const [diagnosticFindings, setDiagnosticFindings] = useState(workOrder?.diagnosticFindings || '');
  const [repairStory, setRepairStory] = useState(workOrder?.repairStory || '');
  const [partsUsed, setPartsUsed] = useState<Part[]>(workOrder?.partsUsed || []);
  const [newPart, setNewPart] = useState<Partial<Part>>({
    name: '',
    partNumber: '',
    quantity: 1,
    description: '',
  });
  const [showSignature, setShowSignature] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [assignedTechnicianId, setAssignedTechnicianId] = useState(workOrder?.technicianId || '');
  const [showCustomerApproval, setShowCustomerApproval] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  if (!workOrder) {
    return (
      <div className="p-6">
        <div className="text-center">
          <p className="text-gray-500">Work order not found</p>
          <button onClick={onBack} className="mt-4 text-blue-600 hover:text-blue-800">
            Go back
          </button>
        </div>
      </div>
    );
  }

  const canEdit = currentUser?.role === 'technician' || currentUser?.role === 'service_writer' || currentUser?.role === 'admin';
  const canAssignTechnician = currentUser?.role === 'service_writer' || currentUser?.role === 'admin';
  const canViewTechnicianId = currentUser?.role === 'service_writer' || currentUser?.role === 'admin';
  const canEditWorkOrderNumber = currentUser?.role === 'service_writer' || currentUser?.role === 'admin';
  const technicians = users.filter(user => user.role === 'technician');

  // Auto-save function
  const autoSave = useCallback(async () => {
    if (!hasUnsavedChanges) return;
    
    setAutoSaveStatus('saving');
    
    try {
      const updates: any = {
        diagnosticFindings,
        repairStory,
        partsUsed,
      };

      if (assignedTechnicianId !== workOrder.technicianId) {
        updates.technicianId = assignedTechnicianId;
        updates.technician = users.find(u => u.id === assignedTechnicianId);
      }

      // Auto-update status based on technician work
      if (currentUser?.role === 'technician' && (diagnosticFindings || repairStory || partsUsed.length > 0)) {
        if (workOrder.status === 'created') {
          updates.status = 'in_progress';
        }
      }
      
      if (diagnosticFindings && repairStory && workOrder.status === 'in_progress') {
        updates.status = 'completed';
      }

      updateWorkOrder(workOrderId, updates);
      setAutoSaveStatus('saved');
      setHasUnsavedChanges(false);
    } catch (error) {
      setAutoSaveStatus('error');
      console.error('Auto-save failed:', error);
    }
  }, [workOrderId, diagnosticFindings, repairStory, partsUsed, assignedTechnicianId, workOrder, currentUser, users, updateWorkOrder, hasUnsavedChanges]);

  // Auto-save effect with debounce
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    
    const timeoutId = setTimeout(() => {
      autoSave();
    }, 2000); // Auto-save after 2 seconds of inactivity

    return () => clearTimeout(timeoutId);
  }, [autoSave, hasUnsavedChanges]);

  // Track changes
  useEffect(() => {
    const hasChanges = 
      diagnosticFindings !== (workOrder?.diagnosticFindings || '') ||
      repairStory !== (workOrder?.repairStory || '') ||
      JSON.stringify(partsUsed) !== JSON.stringify(workOrder?.partsUsed || []) ||
      assignedTechnicianId !== (workOrder?.technicianId || '');
    
    setHasUnsavedChanges(hasChanges);
  }, [diagnosticFindings, repairStory, partsUsed, assignedTechnicianId, workOrder]);

  // Auto-save on page unload
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        autoSave();
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges, autoSave]);

  const handleWorkOrderNumberSave = () => {
    if (!workOrderNumber.trim()) {
      alert('Work order number cannot be empty');
      return;
    }
    
    // Check if the new number already exists (excluding current work order)
    const existingWorkOrder = workOrders.find(wo => 
      wo.workOrderNumber === workOrderNumber && wo.id !== workOrderId
    );
    
    if (existingWorkOrder) {
      alert('This work order number already exists. Please choose a different number.');
      return;
    }
    
    updateWorkOrder(workOrderId, { workOrderNumber });
    setEditingWorkOrderNumber(false);
    alert('Work order number updated successfully!');
    setHasUnsavedChanges(false);
  };

  const handleSave = () => {
    const updates: any = {
      diagnosticFindings,
      repairStory,
      partsUsed,
    };

    if (assignedTechnicianId !== workOrder.technicianId) {
      updates.technicianId = assignedTechnicianId;
      updates.technician = users.find(u => u.id === assignedTechnicianId);
    }

    // Auto-update status based on technician work
    if (currentUser?.role === 'technician' && (diagnosticFindings || repairStory || partsUsed.length > 0)) {
      if (workOrder.status === 'created') {
        updates.status = 'in_progress';
      }
    }
    
    if (diagnosticFindings && repairStory && workOrder.status === 'in_progress') {
      updates.status = 'completed';
    }

    updateWorkOrder(workOrderId, updates);
    setIsEditing(false);
    alert('Work order updated successfully!');
    setHasUnsavedChanges(false);
  };

  const addPart = () => {
    if (newPart.name && newPart.partNumber) {
      const part: Part = {
        id: Date.now().toString(),
        name: newPart.name!,
        partNumber: newPart.partNumber!,
        quantity: newPart.quantity || 1,
        description: newPart.description || '',
      };
      setPartsUsed([...partsUsed, part]);
      setNewPart({ name: '', partNumber: '', quantity: 1, description: '' });
      setHasUnsavedChanges(true);
    }
  };

  const removePart = (partId: string) => {
    setPartsUsed(partsUsed.filter(part => part.id !== partId));
    setHasUnsavedChanges(true);
  };

  const handleSignatureComplete = (signature: string) => {
    updateWorkOrder(workOrderId, {
      signature,
      authorizedBy: workOrder.customer.authorizedPerson,
      authorizedDate: new Date().toISOString(),
      status: 'authorized',
    });
    setShowSignature(false);
    alert('Work order authorized successfully!');
    setHasUnsavedChanges(false);
  };

  const handleCustomerApproval = (signature: string, termsAccepted: boolean) => {
    updateWorkOrder(workOrderId, {
      customerSignature: signature,
      customerApprovalStatus: 'approved',
      customerApprovalDate: new Date().toISOString(),
      termsAccepted,
      status: 'in_progress', // Move to in_progress after customer approval
    });
    setShowCustomerApproval(false);
    alert('Customer approval received! Work can now begin.');
    setHasUnsavedChanges(false);
  };

  const handleCustomerRejection = () => {
    updateWorkOrder(workOrderId, {
      customerApprovalStatus: 'rejected',
    });
    setShowCustomerApproval(false);
    alert('Customer has rejected the work order.');
    setHasUnsavedChanges(false);
  };

  const sendCustomerApprovalEmail = () => {
    const subject = `Work Order Approval Required - WO-${workOrder.workOrderNumber}`;
    const body = `Dear ${workOrder.customer.authorizedPerson},

Please review and approve the work order for your vehicle:

Work Order Number: WO-${workOrder.workOrderNumber}
Vehicle: ${workOrder.vehicle.unitNumber} (${workOrder.vehicle.licensePlate})
Service Requested: ${workOrder.serviceRequested}

Customer Information:
Company: ${workOrder.customer.companyName}
Authorized Person: ${workOrder.customer.authorizedPerson}
Contact: ${workOrder.customer.contactNumber}

Vehicle Information:
VIN: ${workOrder.vehicle.vinNumber}
Unit Number: ${workOrder.vehicle.unitNumber}
License Plate: ${workOrder.vehicle.licensePlate}
${workOrder.vehicle.readingType === 'odometer' ? 'Odometer' : 'Engine Hours'}: ${workOrder.vehicle.odometerReading}

Please review this information and contact us to approve or make any necessary changes.

Best regards,
${company?.name || 'Auto Repair Shop'}
${company?.phone || ''}`;

    const emailUrl = `mailto:${workOrder.customer.email || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = emailUrl;
    setShowCustomerApproval(false);
    alert('Approval email sent to customer!');
  };

  const sendCustomerApprovalWhatsApp = () => {
    const message = `Work Order Approval Required - WO-${workOrder.workOrderNumber}

Dear ${workOrder.customer.authorizedPerson},

Please review and approve the work order for your vehicle:

Vehicle: ${workOrder.vehicle.unitNumber} (${workOrder.vehicle.licensePlate})
Service: ${workOrder.serviceRequested}

Customer Info:
Company: ${workOrder.customer.companyName}
Contact: ${workOrder.customer.contactNumber}

Vehicle Info:
VIN: ${workOrder.vehicle.vinNumber}
License: ${workOrder.vehicle.licensePlate}

Please contact us to approve this work order so we can begin the service.

Thank you!
${company?.name || 'Auto Repair Shop'}`;

    const encodedMessage = encodeURIComponent(message);
    const phoneNumber = workOrder.customer.contactNumber.replace(/\D/g, '');
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    setShowCustomerApproval(false);
    alert('Approval request sent via WhatsApp!');
  };

  const generatePDF = () => {
    // Generate PDF using jsPDF
    const pdfDataUri = generateWorkOrderPDF(workOrder, company);
    
    // Convert data URI to blob and download
    const byteCharacters = atob(pdfDataUri.split(',')[1]);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'application/pdf' });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `WorkOrder-${workOrder.workOrderNumber}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const shareViaWhatsApp = () => {
    const message = `Work Order Update - WO-${workOrder.workOrderNumber}

Dear ${workOrder.customer.authorizedPerson},

Your vehicle service has been completed. Here are the details:

Vehicle: ${workOrder.vehicle.unitNumber} (${workOrder.vehicle.licensePlate})
Service: ${workOrder.serviceRequested}
Status: ${workOrder.status.replace('_', ' ').toUpperCase()}

${workOrder.repairStory ? `Work Performed: ${workOrder.repairStory}` : ''}

Thank you for choosing our service!`;

    const encodedMessage = encodeURIComponent(message);
    const phoneNumber = workOrder.customer.contactNumber.replace(/\D/g, '');
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    setShowShareMenu(false);
  };

  const shareViaEmail = () => {
    const subject = `Work Order Completed - WO-${workOrder.workOrderNumber}`;
    const body = `Dear ${workOrder.customer.authorizedPerson},

Your vehicle service has been completed. Please find the details below:

Work Order Number: WO-${workOrder.workOrderNumber}
Vehicle: ${workOrder.vehicle.unitNumber} (${workOrder.vehicle.licensePlate})
Service Requested: ${workOrder.serviceRequested}
Status: ${workOrder.status.replace('_', ' ').toUpperCase()}

${workOrder.diagnosticFindings ? `Diagnostic Findings:\n${workOrder.diagnosticFindings}\n\n` : ''}
${workOrder.repairStory ? `Work Performed:\n${workOrder.repairStory}\n\n` : ''}

${workOrder.partsUsed.length > 0 ? `Parts Used:\n${workOrder.partsUsed.map(part => `- ${part.name} (${part.partNumber}) x${part.quantity}`).join('\n')}\n\n` : ''}

Completed Date: ${new Date(workOrder.updatedAt).toLocaleDateString()}

Thank you for choosing our service. If you have any questions, please don't hesitate to contact us.

Best regards,
${company?.name || 'Auto Repair Shop'}
${company?.phone || ''}`;

    const emailUrl = `mailto:${workOrder.customer.email || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = emailUrl;
    setShowShareMenu(false);
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <button
          onClick={onBack}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Work Orders
        </button>
        
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3">
              {editingWorkOrderNumber && canEditWorkOrderNumber ? (
                <div className="flex items-center space-x-2">
                  <span className="text-2xl font-bold text-gray-900">Work Order</span>
                  <input
                    type="text"
                    value={workOrderNumber}
                    onChange={(e) => setWorkOrderNumber(e.target.value)}
                    className="text-2xl font-bold text-gray-900 bg-yellow-50 border-2 border-yellow-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="WO-20251"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleWorkOrderNumberSave();
                      }
                      if (e.key === 'Escape') {
                        setEditingWorkOrderNumber(false);
                        setWorkOrderNumber(workOrder.workOrderNumber);
                      }
                    }}
                    autoFocus
                  />
                  <button
                    onClick={handleWorkOrderNumberSave}
                    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setEditingWorkOrderNumber(false);
                      setWorkOrderNumber(workOrder.workOrderNumber);
                    }}
                    className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <h1 className="text-2xl font-bold text-gray-900">
                    Work Order {workOrder.workOrderNumber}
                  </h1>
                  {canEditWorkOrderNumber && (
                    <button
                      onClick={() => {
                        setEditingWorkOrderNumber(true);
                        setWorkOrderNumber(workOrder.workOrderNumber);
                      }}
                      className="p-1 text-gray-400 hover:text-blue-600 rounded"
                      title="Edit work order number"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
            <p className="text-gray-600">
              Status: <span className={`font-medium ${
                workOrder.status === 'completed' ? 'text-green-600' :
                workOrder.status === 'in_progress' ? 'text-yellow-600' :
                workOrder.status === 'authorized' ? 'text-blue-600' :
                workOrder.status === 'waiting_for_parts' ? 'text-orange-600' :
                workOrder.status === 'paid' ? 'text-emerald-600' :
                'text-gray-600'
              }`}>
                {workOrder.status.replace('_', ' ').toUpperCase()}
              </span>
            </p>
          </div>
          
          <div className="flex space-x-3">
            {canEdit && (
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Edit className="h-4 w-4 mr-2" />
                {isEditing ? 'Cancel' : 'Edit'}
              </button>
            )}
            
            {/* Mark as Paid Button */}
            {(currentUser?.role === 'service_writer' || currentUser?.role === 'admin') && 
             workOrder.status === 'authorized' && !workOrder.isPaid && (
              <button
                onClick={() => {
                  updateWorkOrder(workOrderId, {
                    isPaid: true,
                    paidDate: new Date().toISOString(),
                    paidBy: currentUser.name
                  });
                  alert('Work order marked as paid!');
                  setHasUnsavedChanges(false);
                }}
                className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Mark as Paid
              </button>
            )}
            
            {/* Paid Status Indicator */}
            {workOrder.isPaid && (
              <div className="flex items-center px-3 py-2 bg-green-100 text-green-800 rounded-lg border border-green-200">
                <CheckCircle className="h-4 w-4 mr-2" />
                <span className="font-medium">PAID</span>
              </div>
            )}
            
            {/* Auto-save status indicator */}
            {isEditing && (
              <div className="flex items-center px-3 py-2 text-sm">
                {autoSaveStatus === 'saving' && (
                  <span className="text-yellow-600">💾 Saving...</span>
                )}
                {autoSaveStatus === 'saved' && !hasUnsavedChanges && (
                  <span className="text-green-600">✅ Saved</span>
                )}
                {autoSaveStatus === 'error' && (
                  <span className="text-red-600">❌ Save failed</span>
                )}
                {hasUnsavedChanges && autoSaveStatus === 'saved' && (
                  <span className="text-blue-600">📝 Changes pending...</span>
                )}
              </div>
            )}
            
            {workOrder.status === 'created' && !workOrder.customerApprovalStatus && (currentUser?.role === 'service_writer' || currentUser?.role === 'admin') && (
              <button
                onClick={() => setShowCustomerApproval(true)}
                className="flex items-center px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <FileText className="h-4 w-4 mr-2" />
                Get Customer Approval
              </button>
            )}
            
            {workOrder.status === 'completed' && !workOrder.signature && (
              <button
                onClick={() => setShowSignature(true)}
                className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <FileText className="h-4 w-4 mr-2" />
                Authorize
              </button>
            )}
            
            <div className="relative">
              <button
                onClick={() => setShowShareMenu(!showShareMenu)}
                className="flex items-center px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </button>
              
              {showShareMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                  <div className="py-1">
                    <button
                      onClick={generatePDF}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Download className="h-4 w-4 mr-3" />
                      Download PDF
                    </button>
                    <button
                      onClick={shareViaWhatsApp}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <MessageCircle className="h-4 w-4 mr-3" />
                      Send via WhatsApp
                    </button>
                    <button
                      onClick={shareViaEmail}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Mail className="h-4 w-4 mr-3" />
                      Send via Email
                    </button>
                  </div>
                </div>
              )}
              {workOrder.customer.vehicleDroppedBy && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Vehicle Dropped By:</span>
                  <p className="text-gray-900">{workOrder.customer.vehicleDroppedBy}</p>
                </div>
              )}
              {workOrder.customer.vehicleDroppedByContact && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Drop-off Contact:</span>
                  <p className="text-gray-900">{workOrder.customer.vehicleDroppedByContact}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Customer Information</h2>
          <div className="space-y-3">
            <div>
              <span className="text-sm font-medium text-gray-500">Company:</span>
              <p className="text-gray-900">{workOrder.customer.companyName}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Authorized Person:</span>
              <p className="text-gray-900">{workOrder.customer.authorizedPerson}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Contact:</span>
              <p className="text-gray-900">{workOrder.customer.contactNumber}</p>
            </div>
            {workOrder.customer.email && (
              <div>
                <span className="text-sm font-medium text-gray-500">Email:</span>
                <p className="text-gray-900">{workOrder.customer.email}</p>
              </div>
            )}
          </div>
        </div>

        {/* Vehicle Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Vehicle Information</h2>
          <div className="space-y-3">
            <div>
              <span className="text-sm font-medium text-gray-500">VIN:</span>
              <p className="text-gray-900">{workOrder.vehicle.vinNumber}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Unit Number:</span>
              <p className="text-gray-900">{workOrder.vehicle.unitNumber}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">License Plate:</span>
              <p className="text-gray-900">{workOrder.vehicle.licensePlate}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">
                {workOrder.vehicle.readingType === 'odometer' ? 'Odometer' : 'Engine Hours'}:
              </span>
              <p className="text-gray-900">{workOrder.vehicle.odometerReading}</p>
            </div>
          </div>
        </div>

        {/* Service Requested */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Service Requested</h2>
          <p className="text-gray-700">{workOrder.serviceRequested}</p>
        </div>

        {/* Customer Approval Status */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Customer Approval Status</h2>
          <div className="space-y-3">
            <div>
              <span className="text-sm font-medium text-gray-500">Approval Status:</span>
              <p className={`text-lg font-medium ${
                workOrder.customerApprovalStatus === 'approved' ? 'text-green-600' :
                workOrder.customerApprovalStatus === 'rejected' ? 'text-red-600' :
                'text-yellow-600'
              }`}>
                {workOrder.customerApprovalStatus === 'approved' ? 'APPROVED' :
                 workOrder.customerApprovalStatus === 'rejected' ? 'REJECTED' :
                 'PENDING APPROVAL'}
              </p>
            </div>
            
            {workOrder.customerApprovalStatus === 'approved' && workOrder.customerApprovalDate && (
              <div>
                <span className="text-sm font-medium text-gray-500">Approved Date:</span>
                <p className="text-gray-900">{new Date(workOrder.customerApprovalDate).toLocaleString()}</p>
              </div>
            )}
            
            {workOrder.termsAccepted && (
              <div>
                <span className="text-sm font-medium text-gray-500">Terms Accepted:</span>
                <p className="text-green-600 font-medium">✓ Yes</p>
              </div>
            )}
            
            {workOrder.customerApprovalStatus === 'pending' && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-800 text-sm">
                  <strong>Waiting for customer approval.</strong> Work cannot begin until customer reviews and approves the work order.
                </p>
              </div>
            )}
            
            {workOrder.customerApprovalStatus === 'rejected' && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 text-sm">
                  <strong>Customer has rejected this work order.</strong> Please contact the customer to discuss changes.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Technician Assignment */}
        {canViewTechnicianId && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Assigned Technician</h2>
            {isEditing && canAssignTechnician ? (
              <select
                value={assignedTechnicianId}
                onChange={(e) => {
                  setAssignedTechnicianId(e.target.value);
                  setHasUnsavedChanges(true);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select Technician</option>
                {technicians.map(tech => (
                  <option key={tech.id} value={tech.id}>
                    {tech.name}
                  </option>
                ))}
              </select>
            ) : (
              <div>
                <p className="text-gray-900 mb-2">
                  {workOrder.technician?.name || 'Not assigned'}
                </p>
                {canAssignTechnician && !isEditing && (
                  <p className="text-sm text-gray-500">Click Edit to assign a technician</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Work Order Status */}
        {(currentUser?.role === 'service_writer' || currentUser?.role === 'admin') && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Work Order Status</h2>
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-gray-500">Current Status:</span>
                <p className={`text-lg font-medium ${
                  workOrder.status === 'completed' ? 'text-green-600' :
                  workOrder.status === 'in_progress' ? 'text-yellow-600' :
                  workOrder.status === 'authorized' ? 'text-blue-600' :
                  workOrder.status === 'waiting_for_parts' ? 'text-orange-600' :
                  workOrder.status === 'paid' ? 'text-emerald-600' :
                  'text-gray-600'
                }`}>
                  {workOrder.status.replace('_', ' ').toUpperCase()}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Created:</span>
                <p className="text-gray-900">{new Date(workOrder.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Last Updated:</span>
                <p className="text-gray-900">{new Date(workOrder.updatedAt).toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}

        {/* Payment Status */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Status</h2>
          <div className="space-y-3">
            <div>
              <span className="text-sm font-medium text-gray-500">Payment Status:</span>
              <p className={`text-lg font-medium ${
                workOrder.isPaid ? 'text-green-600' : 'text-yellow-600'
              }`}>
                {workOrder.isPaid ? 'PAID' : 'PENDING PAYMENT'}
              </p>
            </div>
            
            {workOrder.isPaid && workOrder.paidDate && (
              <div>
                <span className="text-sm font-medium text-gray-500">Paid Date:</span>
                <p className="text-gray-900">{new Date(workOrder.paidDate).toLocaleString()}</p>
              </div>
            )}
            
            {workOrder.isPaid && workOrder.paidBy && (
              <div>
                <span className="text-sm font-medium text-gray-500">Marked Paid By:</span>
                <p className="text-gray-900">{workOrder.paidBy}</p>
              </div>
            )}
            
            {!workOrder.isPaid && workOrder.status === 'authorized' && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-800 text-sm">
                  <strong>Payment pending.</strong> Mark as paid once payment is received to exclude from future downloads.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions for Service Writers */}
        {(currentUser?.role === 'service_writer' || currentUser?.role === 'admin') && !isEditing && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              {!workOrder.technicianId && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Assign Technician
                </button>
              )}
              {workOrder.status === 'created' && !workOrder.customerApprovalStatus && (
                <button
                  onClick={() => setShowCustomerApproval(true)}
                  className="w-full flex items-center justify-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Get Customer Approval
                </button>
              )}
              {workOrder.status === 'completed' && !workOrder.signature && (
                <button
                  onClick={() => setShowSignature(true)}
                  className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Get Customer Authorization
                </button>
              )}
            </div>
          </div>
        )}

        {/* Technician Instructions */}
        {currentUser?.role === 'technician' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Technician Instructions</h2>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="font-medium text-blue-800">Technician Access</p>
                <p className="text-blue-700">You can view all work orders in the shop and add your diagnostic findings, repair story, and parts used. Click Edit to contribute to any work order.</p>
              </div>
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="font-medium text-green-800">How to Work:</p>
                <ul className="list-disc list-inside text-green-700 mt-2 space-y-1">
                  <li>Click Edit to add your diagnostic findings</li>
                  <li>Describe the repair work performed</li>
                  <li>Add any parts used during the repair</li>
                  <li>Your work will be automatically tracked</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Demo Mode Helper */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Demo Mode Guide</h2>
          <div className="space-y-3 text-sm text-gray-600">
            {canEditWorkOrderNumber && (
              <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                <p className="font-medium text-purple-800 mb-2">Work Order Number Editing:</p>
                <ul className="list-disc list-inside space-y-1 text-purple-700">
                  <li><strong>Click Edit Icon:</strong> Next to work order number to modify it</li>
                  <li><strong>Custom Numbers:</strong> Use any format (WO-20251, WO-CUSTOM-001, etc.)</li>
                  <li><strong>Duplicate Check:</strong> System prevents duplicate work order numbers</li>
                  <li><strong>Press Enter:</strong> To save quickly, or Escape to cancel</li>
                </ul>
              </div>
            )}
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="font-medium text-blue-800 mb-2">Complete Workflow Demo:</p>
              <ol className="list-decimal list-inside space-y-1 text-blue-700">
                <li><strong>Service Writer/Admin:</strong> Get customer approval for the work order</li>
                <li><strong>Service Writer/Admin:</strong> Assign this work order to a technician</li>
                <li><strong>Technician:</strong> Fill in diagnostic findings and repair details</li>
                <li><strong>Service Writer/Admin:</strong> Get customer authorization with signature</li>
                <li><strong>Share Results:</strong> Send work order via WhatsApp, Email, or download PDF</li>
              </ol>
            </div>
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="font-medium text-green-800 mb-2">Sharing Options:</p>
              <ul className="list-disc list-inside space-y-1 text-green-700">
                <li><strong>WhatsApp:</strong> Send work order summary directly to customer's phone</li>
                <li><strong>Email:</strong> Send detailed work order report to customer's email</li>
                <li><strong>PDF Download:</strong> Generate printable work order document</li>
              </ul>
            </div>
            <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <p className="font-medium text-purple-800 mb-2">Technician Features:</p>
              <ul className="list-disc list-inside space-y-1 text-purple-700">
                <li><strong>View All Work Orders:</strong> Technicians can see all work orders in the shop</li>
                <li><strong>Add Work Details:</strong> Any technician can contribute to any work order</li>
                <li><strong>Privacy:</strong> Technician IDs are only visible to admins and service writers</li>
                <li><strong>PDF Privacy:</strong> No technician IDs appear on customer PDFs</li>
                <li><strong>Customer Approval:</strong> Work orders require customer approval before work begins</li>
              </ul>
            </div>
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
              <p className="font-medium text-gray-800 mb-1">Current User Role: 
                <span className="ml-1 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                  {currentUser?.role?.replace('_', ' ').toUpperCase()}
                </span>
              </p>
              <p className="text-gray-600">
                {currentUser?.role === 'admin' && 'You have full access to all features'}
                {currentUser?.role === 'service_writer' && 'You can create work orders and assign technicians'}
                {currentUser?.role === 'technician' && 'You can view and work on all work orders in the shop'}
              </p>
            </div>
          </div>
        </div>

        {/* Legacy Technician Assignment (keeping for compatibility) */}
        {false && canAssignTechnician && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Assigned Technician</h2>
            {isEditing ? (
              <select
                value={assignedTechnicianId}
                onChange={(e) => setAssignedTechnicianId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select Technician</option>
                {technicians.map(tech => (
                  <option key={tech.id} value={tech.id}>
                    {tech.name}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-gray-900">
                {workOrder.technician?.name || 'Not assigned'}
              </p>
            )}
          </div>
        )}

        {/* Diagnostic Findings */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Diagnostic Findings</h2>
          {isEditing ? (
            <textarea
              value={diagnosticFindings}
              onChange={(e) => {
                setDiagnosticFindings(e.target.value);
                setHasUnsavedChanges(true);
              }}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Enter diagnostic findings..."
            />
          ) : (
            <p className="text-gray-700">{diagnosticFindings || 'Not completed'}</p>
          )}
        </div>

        {/* Repair Story */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Repair Story</h2>
          {isEditing ? (
            <textarea
              value={repairStory}
              onChange={(e) => {
                setRepairStory(e.target.value);
                setHasUnsavedChanges(true);
              }}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Describe repairs performed..."
            />
          ) : (
            <p className="text-gray-700">{repairStory || 'Not completed'}</p>
          )}
        </div>

        {/* Parts Used */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Parts Used</h2>
          
          {partsUsed.length > 0 && (
            <div className="mb-4">
              <div className="space-y-2">
                {partsUsed.map((part) => (
                  <div key={part.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{part.name}</p>
                      <p className="text-sm text-gray-600">Part #: {part.partNumber} | Qty: {part.quantity}</p>
                      {part.description && (
                        <p className="text-sm text-gray-500">{part.description}</p>
                      )}
                    </div>
                    {isEditing && (
                      <button
                        onClick={() => removePart(part.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {isEditing && (
            <div className="border-t pt-4">
              <h3 className="font-medium text-gray-900 mb-3">Add Part</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Part name"
                  value={newPart.name}
                 onChange={(e) => {
                   setNewPart({...newPart, name: e.target.value});
                 }}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="text"
                  placeholder="Part number"
                  value={newPart.partNumber}
                 onChange={(e) => {
                   setNewPart({...newPart, partNumber: e.target.value});
                 }}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="number"
                  placeholder="Quantity"
                  value={newPart.quantity}
                 onChange={(e) => {
                   setNewPart({...newPart, quantity: parseInt(e.target.value) || 1});
                 }}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  onClick={addPart}
                  className="flex items-center justify-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Customer Approval Signature */}
        {workOrder.customerSignature && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 lg:col-span-2">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Customer Approval Signature</h2>
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-gray-500">Approved By:</span>
                <p className="text-gray-900">{workOrder.customer.authorizedPerson}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Approval Date:</span>
                <p className="text-gray-900">
                  {workOrder.customerApprovalDate ? new Date(workOrder.customerApprovalDate).toLocaleString() : ''}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Customer Signature:</span>
                <div className="mt-2 border rounded-lg p-2">
                  <img src={workOrder.customerSignature} alt="Customer Approval Signature" className="max-h-20" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Authorization */}
        {workOrder.signature && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 lg:col-span-2">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Customer Authorization</h2>
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-gray-500">Authorized By:</span>
                <p className="text-gray-900">{workOrder.authorizedBy}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Date:</span>
                <p className="text-gray-900">
                  {workOrder.authorizedDate ? new Date(workOrder.authorizedDate).toLocaleString() : ''}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Signature:</span>
                <div className="mt-2 border rounded-lg p-2">
                  <img src={workOrder.signature} alt="Customer Signature" className="max-h-20" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {isEditing && (
        <div className="mt-6 flex justify-end">
          <div className="flex items-center space-x-4">
            {/* Auto-save info */}
            <div className="text-sm text-gray-600">
              {autoSaveStatus === 'saving' && (
                <span className="text-yellow-600">💾 Auto-saving...</span>
              )}
              {autoSaveStatus === 'saved' && !hasUnsavedChanges && (
                <span className="text-green-600">✅ All changes saved automatically</span>
              )}
              {hasUnsavedChanges && (
                <span className="text-blue-600">📝 Changes will be saved automatically</span>
              )}
            </div>
            
            {/* Manual save button (optional) */}
          <button
            onClick={handleSave}
            className="flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            disabled={!hasUnsavedChanges}
          >
            <Save className="h-5 w-5 mr-2" />
            {hasUnsavedChanges ? 'Save Now' : 'Saved'}
          </button>
          </div>
        </div>
      )}

      {showSignature && (
        <SignaturePad
          onSave={handleSignatureComplete}
          onCancel={() => setShowSignature(false)}
          authorizedPerson={workOrder.customer.authorizedPerson}
        />
      )}

      {showCustomerApproval && (
        <CustomerApprovalPad
          workOrder={workOrder}
          company={company}
          onApprove={handleCustomerApproval}
          onReject={handleCustomerRejection}
          onCancel={() => setShowCustomerApproval(false)}
          onSendEmail={sendCustomerApprovalEmail}
          onSendWhatsApp={sendCustomerApprovalWhatsApp}
        />
      )}
    </div>
  );
};

export default WorkOrderDetails;