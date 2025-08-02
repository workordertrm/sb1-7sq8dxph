export interface User {
  id: string;
  shopId: string;
  name: string;
  email: string;
  role: 'admin' | 'service_writer' | 'technician' | 'customer_signature';
  createdAt: string;
  googleId?: string;
  profilePicture?: string;
}

export interface Company {
  id: string;
  shopId: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  logo?: string;
  termsAndConditions: string;
}

export interface Customer {
  id: string;
  shopId: string;
  companyName: string;
  authorizedPerson: string;
  contactNumber: string;
  address?: string;
  email?: string;
  additionalContact?: string;
  vehicleDroppedBy?: string;
  vehicleDroppedByContact?: string;
}

export interface Vehicle {
  id: string;
  shopId: string;
  vinNumber: string;
  unitNumber: string;
  licensePlate: string;
  odometerReading: number;
  readingType: 'odometer' | 'engine_hours';
}

export interface WorkOrder {
  id: string;
  shopId: string;
  workOrderNumber: string;
  customerId: string;
  customer: Customer;
  vehicle: Vehicle;
  serviceRequested: string;
  diagnosticFindings?: string;
  repairStory?: string;
  partsUsed: Part[];
  technicianId?: string;
  technician?: User;
  status: 'pending' | 'in_progress' | 'waiting_for_parts' | 'completed' | 'authorized' | 'paid';
  customerApprovalStatus?: 'pending' | 'approved' | 'rejected';
  customerSignature?: string;
  customerApprovalDate?: string;
  termsAccepted?: boolean;
  isPaid?: boolean;
  paidDate?: string;
  paidBy?: string;
  createdAt: string;
  updatedAt: string;
  authorizedBy?: string;
  authorizedDate?: string;
  signature?: string;
}

export interface Part {
  id: string;
  shopId: string;
  name: string;
  partNumber: string;
  quantity: number;
  description?: string;
}

export interface UserInvitation {
  id: string;
  shopId: string;
  email: string;
  name: string;
  role: 'service_writer' | 'technician';
  invitedBy: string;
  invitedAt: string;
  token: string;
  status: 'pending' | 'accepted' | 'expired';
}