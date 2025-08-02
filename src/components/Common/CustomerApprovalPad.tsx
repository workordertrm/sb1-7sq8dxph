import React, { useRef, useEffect, useState } from 'react';
import { X, Save, RotateCcw, Check, Mail, MessageCircle, Monitor } from 'lucide-react';
import { WorkOrder, Company } from '../../types';

interface CustomerApprovalPadProps {
  workOrder: WorkOrder;
  company: Company | null;
  onApprove: (signature: string, termsAccepted: boolean) => void;
  onReject: () => void;
  onCancel: () => void;
  onSendEmail: () => void;
  onSendWhatsApp: () => void;
}

const CustomerApprovalPad: React.FC<CustomerApprovalPadProps> = ({ 
  workOrder, 
  company, 
  onApprove, 
  onReject, 
  onCancel,
  onSendEmail,
  onSendWhatsApp
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showSignaturePad, setShowSignaturePad] = useState(false);

  useEffect(() => {
    if (showSignaturePad) {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Set canvas size
      canvas.width = 600;
      canvas.height = 200;

      // Set drawing styles
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Fill with white background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }, [showSignaturePad]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDrawing.current = true;
    draw(e);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const stopDrawing = () => {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const saveSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataURL = canvas.toDataURL();
    onApprove(dataURL, termsAccepted);
  };

  const handleDigitalApproval = () => {
    if (!termsAccepted) {
      alert('Please accept the terms and conditions to proceed.');
      return;
    }
    setShowSignaturePad(true);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Customer Work Order Approval</h2>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {!showSignaturePad ? (
            <>
              {/* Work Order Information Review */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Please Review Your Work Order Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {/* Customer Information */}
                  <div className="bg-gray-50 rounded-lg p-4">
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
                    </div>
                  </div>

                  {/* Vehicle Information */}
                  <div className="bg-gray-50 rounded-lg p-4">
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
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Service Requested</h4>
                  <p className="text-sm text-gray-700">{workOrder.serviceRequested}</p>
                </div>

                {/* Terms and Conditions */}
                {company?.termsAndConditions && (
                  <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h4 className="font-semibold text-gray-900 mb-3">Terms & Conditions</h4>
                    <div className="max-h-32 overflow-y-auto text-sm text-gray-700 mb-4">
                      {company.termsAndConditions}
                    </div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={termsAccepted}
                        onChange={(e) => setTermsAccepted(e.target.checked)}
                        className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="text-sm font-medium text-gray-900">
                        I have read and agree to the terms and conditions
                      </span>
                    </label>
                  </div>
                )}
              </div>

              {/* Approval Options */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Approval Options</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <button
                    onClick={handleDigitalApproval}
                    className="flex flex-col items-center p-4 border-2 border-blue-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors"
                  >
                    <Monitor className="h-8 w-8 text-blue-600 mb-2" />
                    <span className="font-medium text-gray-900">Sign Digitally</span>
                    <span className="text-sm text-gray-600 text-center">Sign on this device</span>
                  </button>

                  <button
                    onClick={onSendEmail}
                    className="flex flex-col items-center p-4 border-2 border-green-200 rounded-lg hover:border-green-400 hover:bg-green-50 transition-colors"
                  >
                    <Mail className="h-8 w-8 text-green-600 mb-2" />
                    <span className="font-medium text-gray-900">Send via Email</span>
                    <span className="text-sm text-gray-600 text-center">Email approval link</span>
                  </button>

                  <button
                    onClick={onSendWhatsApp}
                    className="flex flex-col items-center p-4 border-2 border-purple-200 rounded-lg hover:border-purple-400 hover:bg-purple-50 transition-colors"
                  >
                    <MessageCircle className="h-8 w-8 text-purple-600 mb-2" />
                    <span className="font-medium text-gray-900">Send via WhatsApp</span>
                    <span className="text-sm text-gray-600 text-center">WhatsApp approval link</span>
                  </button>
                </div>

                <div className="flex justify-between">
                  <button
                    onClick={onReject}
                    className="px-6 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    Reject Work Order
                  </button>
                  <button
                    onClick={onCancel}
                    className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Digital Signature Pad */}
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  I, <strong>{workOrder.customer.authorizedPerson}</strong>, have reviewed the above information and agree to the terms and conditions.
                </p>
                <p className="text-sm font-medium text-gray-700">
                  Please sign below to approve this work order:
                </p>
              </div>

              <div className="border border-gray-300 rounded-lg p-4 mb-4">
                <canvas
                  ref={canvasRef}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  className="w-full border border-gray-200 rounded cursor-crosshair"
                  style={{ maxWidth: '100%', height: '200px' }}
                />
              </div>

              <div className="flex justify-between">
                <button
                  onClick={clearSignature}
                  className="flex items-center px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Clear
                </button>

                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowSignaturePad(false)}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={saveSignature}
                    className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Approve Work Order
                  </button>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Date: {new Date().toLocaleDateString()} | Time: {new Date().toLocaleTimeString()}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerApprovalPad;