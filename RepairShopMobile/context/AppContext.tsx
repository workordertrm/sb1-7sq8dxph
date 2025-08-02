import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Company, WorkOrder, Customer } from '../types';

// Generate unique shop ID for new shops
const generateShopId = (): string => {
  return 'shop_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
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
  login: (email: string, password: string, signupData?: any) => Promise<boolean>;
  logout: () => void;
  setCompany: (company: Company) => void;
  addWorkOrder: (workOrder: Omit<WorkOrder, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateWorkOrder: (id: string, updates: Partial<WorkOrder>) => void;
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  addCustomer: (customer: Customer) => void;
  loading: boolean;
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
  const [loading, setLoading] = useState(true);

  // Filtered data based on current user's shop
  const workOrders = currentUser ? filterByShopId(allWorkOrders, currentUser.shopId) : [];
  const users = currentUser ? filterByShopId(allUsers, currentUser.shopId) : [];
  const customers = currentUser ? filterByShopId(allCustomers, currentUser.shopId) : [];

  // Initialize demo data
  useEffect(() => {
    const initializeData = async () => {
      try {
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

        // Load from AsyncStorage or use demo data
        const savedUsers = await AsyncStorage.getItem('repairshop_all_users');
        const savedCompanies = await AsyncStorage.getItem('repairshop_all_companies');
        const savedWorkOrders = await AsyncStorage.getItem('repairshop_all_workorders');
        const savedCustomers = await AsyncStorage.getItem('repairshop_all_customers');

        // Always ensure demo users are available
        const currentUsers = savedUsers ? JSON.parse(savedUsers) : [];
        const mergedUsers = [...demoUsers];
        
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

        // Save demo data to AsyncStorage if not exists
        await AsyncStorage.setItem('repairshop_all_users', JSON.stringify(mergedUsers));
        await AsyncStorage.setItem('repairshop_all_companies', JSON.stringify(mergedCompanies));
        if (!savedWorkOrders) {
          await AsyncStorage.setItem('repairshop_all_workorders', JSON.stringify([]));
        }
        if (!savedCustomers) {
          await AsyncStorage.setItem('repairshop_all_customers', JSON.stringify(demoCustomers));
        }

        // Load current user
        const savedCurrentUser = await AsyncStorage.getItem('repairshop_currentuser');
        if (savedCurrentUser) {
          setCurrentUser(JSON.parse(savedCurrentUser));
        }
      } catch (error) {
        console.error('Error initializing data:', error);
      } finally {
        setLoading(false);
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

  const login = async (email: string, password: string, signupData?: any): Promise<boolean> => {
    try {
      if (signupData) {
        const existingUser = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (existingUser) {
          return false;
        }

        // Generate new shop ID for new shop
        const newShopId = generateShopId();

        const newUser: User = {
          id: Date.now().toString(),
          shopId: newShopId,
          name: signupData.name,
          email: signupData.email,
          role: 'admin', // All new signups are admins
          createdAt: new Date().toISOString()
        };

        // Create default company for new shop
        const newCompany: Company = {
          id: Date.now().toString(),
          shopId: newShopId,
          name: signupData.name + "'s Auto Repair",
          address: '',
          phone: '',
          email: signupData.email,
          website: '',
          logo: '',
          termsAndConditions: 'All work is guaranteed for 30 days or 1,000 miles, whichever comes first. Customer is responsible for all charges incurred.'
        };

        const updatedUsers = [...allUsers, newUser];
        const updatedCompanies = [...allCompanies, newCompany];
        
        setAllUsers(updatedUsers);
        setAllCompanies(updatedCompanies);
        await AsyncStorage.setItem('repairshop_all_users', JSON.stringify(updatedUsers));
        await AsyncStorage.setItem('repairshop_all_companies', JSON.stringify(updatedCompanies));
        
        setCurrentUser(newUser);
        await AsyncStorage.setItem('repairshop_currentuser', JSON.stringify(newUser));
        return true;
      } else {
        const user = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
        
        if (user && password === 'password') {
          setCurrentUser(user);
          await AsyncStorage.setItem('repairshop_currentuser', JSON.stringify(user));
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      setCurrentUser(null);
      await AsyncStorage.removeItem('repairshop_currentuser');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateCompanyProfile = async (updatedCompany: Company) => {
    try {
      const updatedCompanies = allCompanies.map(c => 
        c.shopId === updatedCompany.shopId ? updatedCompany : c
      );
      setAllCompanies(updatedCompanies);
      await AsyncStorage.setItem('repairshop_all_companies', JSON.stringify(updatedCompanies));
    } catch (error) {
      console.error('Error updating company:', error);
    }
  };

  const addWorkOrder = async (workOrderData: Omit<WorkOrder, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      if (!currentUser) return;
      
      let workOrderNumber = workOrderData.workOrderNumber;
      
      if (!workOrderNumber) {
        const currentYear = new Date().getFullYear();
        const yearPrefix = currentYear.toString();
        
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
        
        workOrderNumber = `${yearPrefix}${nextNumber}`;
      }
      
      const newWorkOrder: WorkOrder = {
        ...workOrderData,
        id: Date.now().toString(),
        shopId: currentUser.shopId,
        workOrderNumber,
        status: workOrderData.status || 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      const updatedWorkOrders = [...allWorkOrders, newWorkOrder];
      setAllWorkOrders(updatedWorkOrders);
      await AsyncStorage.setItem('repairshop_all_workorders', JSON.stringify(updatedWorkOrders));
    } catch (error) {
      console.error('Error adding work order:', error);
    }
  };

  const updateWorkOrder = async (id: string, updates: Partial<WorkOrder>) => {
    try {
      if (!currentUser) return;
      
      const updatedWorkOrders = allWorkOrders.map(wo => 
        wo.id === id && wo.shopId === currentUser.shopId
          ? { ...wo, ...updates, updatedAt: new Date().toISOString() }
          : wo
      );
      setAllWorkOrders(updatedWorkOrders);
      await AsyncStorage.setItem('repairshop_all_workorders', JSON.stringify(updatedWorkOrders));
    } catch (error) {
      console.error('Error updating work order:', error);
    }
  };

  const addUser = async (userData: Omit<User, 'id'>) => {
    try {
      if (!currentUser || currentUser.role !== 'admin') return;
      
      const newUser: User = {
        ...userData,
        id: Date.now().toString(),
        shopId: currentUser.shopId
      };
      
      const updatedUsers = [...allUsers, newUser];
      setAllUsers(updatedUsers);
      await AsyncStorage.setItem('repairshop_all_users', JSON.stringify(updatedUsers));
    } catch (error) {
      console.error('Error adding user:', error);
    }
  };

  const updateUser = async (id: string, updates: Partial<User>) => {
    try {
      if (!currentUser || currentUser.role !== 'admin') return;
      
      const updatedUsers = allUsers.map(user => 
        user.id === id && user.shopId === currentUser.shopId ? { ...user, ...updates } : user
      );
      setAllUsers(updatedUsers);
      await AsyncStorage.setItem('repairshop_all_users', JSON.stringify(updatedUsers));
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const deleteUser = async (id: string) => {
    try {
      if (!currentUser || currentUser.role !== 'admin') return;
      
      const updatedUsers = allUsers.filter(user => !(user.id === id && user.shopId === currentUser.shopId));
      setAllUsers(updatedUsers);
      await AsyncStorage.setItem('repairshop_all_users', JSON.stringify(updatedUsers));
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const addCustomer = async (customer: Customer) => {
    try {
      if (!currentUser) return;
      
      const customerWithShopId = { ...customer, shopId: currentUser.shopId };
      const updatedCustomers = [...allCustomers, customerWithShopId];
      setAllCustomers(updatedCustomers);
      await AsyncStorage.setItem('repairshop_all_customers', JSON.stringify(updatedCustomers));
    } catch (error) {
      console.error('Error adding customer:', error);
    }
  };

  const value: AppContextType = {
    currentUser,
    company,
    workOrders,
    users,
    customers,
    login,
    logout,
    setCompany: updateCompanyProfile,
    addWorkOrder,
    updateWorkOrder,
    addUser,
    updateUser,
    deleteUser,
    addCustomer,
    loading
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};