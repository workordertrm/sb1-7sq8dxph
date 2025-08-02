import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Company, WorkOrder, Customer, UserInvitation } from '../types';
import { downloadTodaysWorkOrders } from '../utils/pdfGenerator';

// Generate unique shop ID for new shops
const generateShopId = (): string => {
  return 'shop_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
};

// Generate invitation token
const generateInvitationToken = (): string => {
  return 'inv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 16);
};

// Data filtering utilities
const filterByShopId = <T extends { shopId: string }>(items: T[], shopId: string): T[] => {
  return items.filter(item => item.shopId === shopId);
};

interface AppContextType {
  currentUser: User | null;
  company: Company | null;
  workOrders: WorkOrder[];
  users: User[];
  customers: Customer[];
  userInvitations: UserInvitation[];
  login: (email: string, password: string, signupData?: any, googleUserInfo?: any) => Promise<boolean>;
  loginWithInvitation: (token: string, password: string, googleUserInfo?: any) => Promise<boolean>;
  logout: () => void;
  setCompany: (company: Company) => void;
  addWorkOrder: (workOrder: WorkOrder) => void;
  updateWorkOrder: (id: string, updates: Partial<WorkOrder>) => void;
  addUser: (user: User) => void;
  inviteUser: (inviteData: { name: string; email: string; role: 'service_writer' | 'technician' }) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  addCustomer: (customer: Customer) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [allWorkOrders, setAllWorkOrders] = useState<WorkOrder[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [allCustomers, setAllCustomers] = useState<Customer[]>([]);
  const [allCompanies, setAllCompanies] = useState<Company[]>([]);
  const [allUserInvitations, setAllUserInvitations] = useState<UserInvitation[]>([]);

  // Filtered data based on current user's shop
  const workOrders = currentUser ? filterByShopId(allWorkOrders, currentUser.shopId) : [];
  const users = currentUser ? filterByShopId(allUsers, currentUser.shopId) : [];
  const customers = currentUser ? filterByShopId(allCustomers, currentUser.shopId) : [];
  const userInvitations = currentUser ? filterByShopId(allUserInvitations, currentUser.shopId) : [];

  // Initialize demo data
  useEffect(() => {
    const initializeData = () => {
      const demoShopId = 'demo_shop_001';
      
      // Initialize demo users
      const demoUsers: User[] = [
        {
          id: '1',
          shopId: demoShopId,
          name: 'Admin User',
          email: 'admin@repairshop.com',
          role: 'admin',
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          shopId: demoShopId,
          name: 'Service Writer',
          email: 'writer@repairshop.com',
          role: 'service_writer',
          createdAt: new Date().toISOString()
        },
        {
          id: '3',
          shopId: demoShopId,
          name: 'Technician',
          email: 'tech@repairshop.com',
          role: 'technician',
          createdAt: new Date().toISOString()
        },
        {
          id: '4',
          shopId: demoShopId,
          name: 'Customer Signature',
          email: 'customer@repairshop.com',
          role: 'customer_signature',
          createdAt: new Date().toISOString()
        }
      ];

      // Initialize demo customers
      const demoCustomers: Customer[] = [
        {
          id: '1',
          shopId: demoShopId,
          companyName: 'ABC Transport Co.',
          authorizedPerson: 'John Smith',
          contactNumber: '(555) 123-4567',
          address: '123 Business Ave, City, ST 12345',
          email: 'john@abctransport.com',
          vehicleDroppedBy: 'Mike Johnson',
          vehicleDroppedByContact: '(555) 111-2222'
        },
        {
          id: '2',
          shopId: demoShopId,
          companyName: 'XYZ Logistics',
          authorizedPerson: 'Sarah Johnson',
          contactNumber: '(555) 987-6543',
          address: '456 Commerce St, City, ST 12345',
          email: 'sarah@xyzlogistics.com',
          vehicleDroppedBy: 'Tom Wilson',
          vehicleDroppedByContact: '(555) 333-4444'
        }
      ];

      // Initialize demo company
      const demoCompany: Company = {
        id: '1',
        shopId: demoShopId,
        name: 'Demo Auto Repair',
        address: '123 Main Street, Anytown, ST 12345',
        phone: '(555) 123-4567',
        email: 'info@demoautorepair.com',
        website: 'www.demoautorepair.com',
        logo: '',
        termsAndConditions: 'All work is guaranteed for 30 days or 1,000 miles, whichever comes first. Customer is responsible for all charges incurred.'
      };

      // Load from localStorage or use demo data
      const savedUsers = localStorage.getItem('repairshop_all_users');
      const savedCompanies = localStorage.getItem('repairshop_all_companies');
      const savedWorkOrders = localStorage.getItem('repairshop_all_workorders');
      const savedCustomers = localStorage.getItem('repairshop_all_customers');

      const savedInvitations = localStorage.getItem('repairshop_all_invitations');

      // Always ensure demo users are available, merge with saved users
      const currentUsers = savedUsers ? JSON.parse(savedUsers) : [];
      const mergedUsers = [...demoUsers];
      
      // Add any additional users from localStorage that aren't in demo
      currentUsers.forEach((savedUser: User) => {
        if (!mergedUsers.find(u => u.email === savedUser.email)) {
          mergedUsers.push(savedUser);
        }
      });
      
      const currentCompanies = savedCompanies ? JSON.parse(savedCompanies) : [];
      const mergedCompanies = currentCompanies.find((c: Company) => c.shopId === demoShopId) ? currentCompanies : [...currentCompanies, demoCompany];
      
      setAllUsers(mergedUsers);
      setAllCompanies(mergedCompanies);
      setAllWorkOrders(savedWorkOrders ? JSON.parse(savedWorkOrders) : []);
      setAllCustomers(savedCustomers ? JSON.parse(savedCustomers) : demoCustomers);
      setAllUserInvitations(savedInvitations ? JSON.parse(savedInvitations) : []);

      // Save demo data to localStorage if not exists
      localStorage.setItem('repairshop_all_users', JSON.stringify(mergedUsers));
      localStorage.setItem('repairshop_all_companies', JSON.stringify(mergedCompanies));
      if (!savedWorkOrders) {
        localStorage.setItem('repairshop_all_workorders', JSON.stringify([]));
      }
      if (!savedCustomers) {
        localStorage.setItem('repairshop_all_customers', JSON.stringify(demoCustomers));
      }
      if (!savedInvitations) {
        localStorage.setItem('repairshop_all_invitations', JSON.stringify([]));
      }
    };

    initializeData();
  }, []);

  // Set company when current user changes
  useEffect(() => {
    if (currentUser) {
      const userCompany = allCompanies.find(c => c.shopId === currentUser.shopId);
      setCompany(userCompany || null);
    } else {
      setCompany(null);
    }
  }, [currentUser, allCompanies]);

  const login = async (email: string, password: string, signupData?: any, googleUserInfo?: any): Promise<boolean> => {
    // If signupData is provided, this is a signup request
    if (signupData) {
      // Check if user already exists
      const existingUser = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        return false; // User already exists
      }

      // Generate new shop ID for new shop
      const newShopId = generateShopId();

      // Create new user
      const newUser: User = {
        id: Date.now().toString(),
        shopId: newShopId,
        name: googleUserInfo?.name || signupData.name,
        email: googleUserInfo?.email || signupData.email,
        role: 'admin', // All new signups are admins (after email verification)
        createdAt: new Date().toISOString(),
        googleId: googleUserInfo?.google_id,
        profilePicture: googleUserInfo?.picture
      };

      // Create default company for new shop
      const newCompany: Company = {
        id: Date.now().toString(),
        shopId: newShopId,
        name: (googleUserInfo?.name || signupData.name) + "'s Auto Repair",
        address: '',
        phone: '',
        email: googleUserInfo?.email || signupData.email,
        website: '',
        logo: '',
        termsAndConditions: 'All work is guaranteed for 30 days or 1,000 miles, whichever comes first. Customer is responsible for all charges incurred.'
      };

      const updatedUsers = [...allUsers, newUser];
      const updatedCompanies = [...allCompanies, newCompany];
      
      setAllUsers(updatedUsers);
      setAllCompanies(updatedCompanies);
      localStorage.setItem('repairshop_all_users', JSON.stringify(updatedUsers));
      localStorage.setItem('repairshop_all_companies', JSON.stringify(updatedCompanies));
      
      // Log in the new user
      setCurrentUser(newUser);
      localStorage.setItem('repairshop_currentuser', JSON.stringify(newUser));
      return true;
    } else {
      // Regular login
      const user = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (user && (password === 'password' || password === 'google_auth')) {
        // Update user info if logging in with Google
        if (googleUserInfo && password === 'google_auth') {
          const updatedUser = {
            ...user,
            name: googleUserInfo.name || user.name,
            profilePicture: googleUserInfo.picture || user.profilePicture,
            googleId: googleUserInfo.google_id || user.googleId
          };
          
          const updatedUsers = allUsers.map(u => u.id === user.id ? updatedUser : u);
          setAllUsers(updatedUsers);
          localStorage.setItem('repairshop_all_users', JSON.stringify(updatedUsers));
          setCurrentUser(updatedUser);
        } else {
          setCurrentUser(user);
        }
        setCurrentUser(user);
        localStorage.setItem('repairshop_currentuser', JSON.stringify(user));
        return true;
      }
    }
    return false;
  };

  const loginWithInvitation = async (token: string, password: string, googleUserInfo?: any): Promise<boolean> => {
    // Find the invitation
    const invitation = allUserInvitations.find(inv => inv.token === token && inv.status === 'pending');
    if (!invitation) {
      return false;
    }

    // Create user account
    const newUser: User = {
      id: Date.now().toString(),
      shopId: invitation.shopId,
      name: googleUserInfo?.name || invitation.name,
      email: googleUserInfo?.email || invitation.email,
      role: invitation.role,
      createdAt: new Date().toISOString(),
      googleId: googleUserInfo?.google_id,
      profilePicture: googleUserInfo?.picture
    };

    // Update users and mark invitation as accepted
    const updatedUsers = [...allUsers, newUser];
    const updatedInvitations = allUserInvitations.map(inv => 
      inv.id === invitation.id ? { ...inv, status: 'accepted' as const } : inv
    );

    setAllUsers(updatedUsers);
    setAllUserInvitations(updatedInvitations);
    localStorage.setItem('repairshop_all_users', JSON.stringify(updatedUsers));
    localStorage.setItem('repairshop_all_invitations', JSON.stringify(updatedInvitations));

    // Log in the new user
    setCurrentUser(newUser);
    localStorage.setItem('repairshop_currentuser', JSON.stringify(newUser));
    return true;
  };

  const logout = async () => {
    // Auto-download work orders silently for service writers and admins
    if (currentUser?.role === 'service_writer' || currentUser?.role === 'admin') {
      try {
        // Download all work orders silently without user prompts
        console.log('Auto-downloading work orders on logout...');
        await downloadTodaysWorkOrders(workOrders, company, currentUser);
      } catch (error) {
        console.error('Error downloading work orders on logout:', error);
        // Silent error handling - don't interrupt logout process
      }
    }
    
    setCurrentUser(null);
    localStorage.removeItem('repairshop_currentuser');
  };

  const updateCompanyProfile = (updatedCompany: Company) => {
    const updatedCompanies = allCompanies.map(c => 
      c.shopId === updatedCompany.shopId ? updatedCompany : c
    );
    setAllCompanies(updatedCompanies);
    localStorage.setItem('repairshop_all_companies', JSON.stringify(updatedCompanies));
  };

  const addWorkOrder = (workOrderData: Omit<WorkOrder, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!currentUser) return;
    
    let workOrderNumber = workOrderData.workOrderNumber;
    
    // Generate work order number only if not provided
    if (!workOrderNumber) {
      const currentYear = new Date().getFullYear();
      const yearPrefix = currentYear.toString();
      
      // Find the highest number for current year
      const currentYearWorkOrders = workOrders.filter(wo =>
        wo.workOrderNumber.startsWith(yearPrefix) && wo.shopId === currentUser.shopId
      );
      
      let nextNumber = 1;
      if (currentYearWorkOrders.length > 0) {
        const numbers = currentYearWorkOrders.map(wo => {
          const numberPart = wo.workOrderNumber.replace(yearPrefix, '');
          return parseInt(numberPart) || 0;
        });
        nextNumber = Math.max(...numbers) + 1;
      }
      
      workOrderNumber = `WO-${yearPrefix}${nextNumber}`;
    }
    
    const newWorkOrder: WorkOrder = {
      ...workOrderData,
      id: Date.now().toString(),
      shopId: currentUser.shopId,
      workOrderNumber,
      status: workOrderData.status || 'pending', // Default to pending instead of created
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const updatedWorkOrders = [...allWorkOrders, newWorkOrder];
    setAllWorkOrders(updatedWorkOrders);
    localStorage.setItem('repairshop_all_workorders', JSON.stringify(updatedWorkOrders));
  };

  const updateWorkOrder = (id: string, updates: Partial<WorkOrder>) => {
    if (!currentUser) return;
    
    const updatedWorkOrders = allWorkOrders.map(wo => 
      wo.id === id && wo.shopId === currentUser.shopId
        ? { ...wo, ...updates, updatedAt: new Date().toISOString() }
        : wo
    );
    setAllWorkOrders(updatedWorkOrders);
    localStorage.setItem('repairshop_all_workorders', JSON.stringify(updatedWorkOrders));
  };

  const addUser = (userData: Omit<User, 'id'>) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    
    const newUser: User = {
      ...userData,
      id: Date.now().toString(),
      shopId: currentUser.shopId
    };
    
    const updatedUsers = [...allUsers, newUser];
    setAllUsers(updatedUsers);
    localStorage.setItem('repairshop_all_users', JSON.stringify(updatedUsers));
  };

  const inviteUser = (inviteData: { name: string; email: string; role: 'service_writer' | 'technician' }) => {
    if (!currentUser || currentUser.role !== 'admin') return;

    const invitation: UserInvitation = {
      id: Date.now().toString(),
      shopId: currentUser.shopId,
      email: inviteData.email,
      name: inviteData.name,
      role: inviteData.role,
      invitedBy: currentUser.id,
      invitedAt: new Date().toISOString(),
      token: generateInvitationToken(),
      status: 'pending'
    };

    const updatedInvitations = [...allUserInvitations, invitation];
    setAllUserInvitations(updatedInvitations);
    localStorage.setItem('repairshop_all_invitations', JSON.stringify(updatedInvitations));

    // Send invitation email
    sendInvitationEmail(invitation);
  };

  const sendInvitationEmail = (invitation: UserInvitation) => {
    const invitationLink = `${window.location.origin}?invite=${invitation.token}`;
    const adminName = currentUser?.name || 'Administrator';
    const companyName = company?.name || 'Repair Shop';

    const subject = `Invitation to join ${companyName} - Repair Shop Management System`;
    const body = `Dear ${invitation.name},

You have been invited by ${adminName} to join ${companyName} as a ${invitation.role.replace('_', ' ')} in their repair shop management system.

Your Role: ${invitation.role.replace('_', ' ').toUpperCase()}

To complete your registration and set up your password, please click the link below:
${invitationLink}

This invitation link is secure and can only be used once. You will be able to set your own password during the registration process.

If you have any questions, please contact ${adminName} directly.

Best regards,
${companyName}
Repair Shop Management System`;

    const emailUrl = `mailto:${invitation.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = emailUrl;
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    
    const updatedUsers = allUsers.map(user => 
      user.id === id && user.shopId === currentUser.shopId ? { ...user, ...updates } : user
    );
    setAllUsers(updatedUsers);
    localStorage.setItem('repairshop_all_users', JSON.stringify(updatedUsers));
  };

  const deleteUser = (id: string) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    
    const updatedUsers = allUsers.filter(user => !(user.id === id && user.shopId === currentUser.shopId));
    setAllUsers(updatedUsers);
    localStorage.setItem('repairshop_all_users', JSON.stringify(updatedUsers));
  };

  const addCustomer = (customer: Customer) => {
    if (!currentUser) return;
    
    const customerWithShopId = { ...customer, shopId: currentUser.shopId };
    const updatedCustomers = [...allCustomers, customerWithShopId];
    setAllCustomers(updatedCustomers);
    localStorage.setItem('repairshop_all_customers', JSON.stringify(updatedCustomers));
  };

  // Load current user from localStorage on mount
  useEffect(() => {
    const savedCurrentUser = localStorage.getItem('repairshop_currentuser');
    if (savedCurrentUser) {
      setCurrentUser(JSON.parse(savedCurrentUser));
    }
  }, []);

  const value: AppContextType = {
    currentUser,
    company,
    workOrders,
    users,
    customers,
    userInvitations,
    login,
    loginWithInvitation,
    logout,
    setCompany: updateCompanyProfile,
    addWorkOrder,
    updateWorkOrder,
    addUser,
    inviteUser,
    updateUser,
    deleteUser,
    addCustomer
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};