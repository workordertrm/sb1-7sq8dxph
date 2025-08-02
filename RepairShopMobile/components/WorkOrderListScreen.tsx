import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

interface WorkOrderListScreenProps {
  onSelectWorkOrder: (workOrderId: string) => void;
}

const WorkOrderListScreen: React.FC<WorkOrderListScreenProps> = ({ onSelectWorkOrder }) => {
  const { workOrders, currentUser, updateWorkOrder } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedWorkOrderId, setSelectedWorkOrderId] = useState<string | null>(null);

  const filteredWorkOrders = workOrders.filter(wo => {
    const matchesSearch = wo.workOrderNumber.includes(searchTerm) ||
                         wo.customer.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         wo.customer.authorizedPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         wo.vehicle.vinNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         wo.vehicle.vinNumber.slice(-6).includes(searchTerm) ||
                         wo.vehicle.unitNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         wo.vehicle.licensePlate.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || wo.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return { bg: '#f3f4f6', text: '#374151' };
      case 'waiting_for_parts':
        return { bg: '#fed7aa', text: '#ea580c' };
      case 'completed':
        return { bg: '#d1fae5', text: '#065f46' };
      case 'in_progress':
        return { bg: '#fef3c7', text: '#92400e' };
      case 'authorized':
        return { bg: '#dbeafe', text: '#1d4ed8' };
      case 'paid':
        return { bg: '#a7f3d0', text: '#047857' };
      default:
        return { bg: '#f3f4f6', text: '#374151' };
    }
  };

  const getApprovalStatusColor = (approvalStatus?: string) => {
    switch (approvalStatus) {
      case 'approved':
        return { bg: '#d1fae5', text: '#065f46' };
      case 'rejected':
        return { bg: '#fecaca', text: '#dc2626' };
      default:
        return { bg: '#fef3c7', text: '#92400e' };
    }
  };

  const handleStatusChange = (workOrderId: string, newStatus: string) => {
    const updates: any = { status: newStatus };
    
    if (newStatus === 'paid') {
      updates.isPaid = true;
      updates.paidDate = new Date().toISOString();
      updates.paidBy = currentUser?.name;
    }
    
    updateWorkOrder(workOrderId, updates);
    setShowStatusModal(false);
    setSelectedWorkOrderId(null);
    Alert.alert('Success', 'Work order status updated successfully!');
  };

  const openStatusModal = (workOrderId: string) => {
    setSelectedWorkOrderId(workOrderId);
    setShowStatusModal(true);
  };

  const canChangeStatus = currentUser?.role === 'service_writer' || currentUser?.role === 'admin';

  const statusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'waiting_for_parts', label: 'Waiting for Parts' },
    { value: 'completed', label: 'Completed' },
    { value: 'paid', label: 'Paid' }
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Work Orders</Text>
        <Text style={styles.subtitle}>Manage and track work orders</Text>
      </View>

      {/* Search and Filter */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search work orders..."
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>
        
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="filter" size={20} color="#6b7280" />
        </TouchableOpacity>
      </View>

      {/* Work Orders List */}
      <ScrollView style={styles.workOrdersList}>
        {filteredWorkOrders.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text" size={48} color="#d1d5db" />
            <Text style={styles.emptyStateText}>No work orders found</Text>
          </View>
        ) : (
          filteredWorkOrders.map((workOrder) => (
            <TouchableOpacity
              key={workOrder.id}
              style={styles.workOrderCard}
              onPress={() => onSelectWorkOrder(workOrder.id)}
            >
              <View style={styles.workOrderHeader}>
                <Text style={styles.workOrderNumber}>WO-{workOrder.workOrderNumber}</Text>
                <View style={styles.statusContainer}>
                  {canChangeStatus ? (
                    <TouchableOpacity
                      style={styles.statusDropdownButton}
                      onPress={() => openStatusModal(workOrder.id)}
                    >
                      <View style={[
                        styles.statusBadge,
                        { backgroundColor: getStatusColor(workOrder.status).bg }
                      ]}>
                        <Text style={[
                          styles.statusText,
                          { color: getStatusColor(workOrder.status).text }
                        ]}>
                          {workOrder.status.replace('_', ' ').toUpperCase()}
                        </Text>
                      </View>
                      <Ionicons name="chevron-down" size={16} color="#6b7280" />
                    </TouchableOpacity>
                  ) : (
                    <View style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(workOrder.status).bg }
                    ]}>
                      <Text style={[
                        styles.statusText,
                        { color: getStatusColor(workOrder.status).text }
                      ]}>
                        {workOrder.status.replace('_', ' ').toUpperCase()}
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              <View style={styles.workOrderContent}>
                <View style={styles.customerInfo}>
                  <Text style={styles.customerName}>{workOrder.customer.companyName}</Text>
                  <Text style={styles.customerContact}>{workOrder.customer.authorizedPerson}</Text>
                </View>

                <View style={styles.vehicleInfo}>
                  <Text style={styles.vehicleText}>Unit: {workOrder.vehicle.unitNumber}</Text>
                  <Text style={styles.vehicleText}>License: {workOrder.vehicle.licensePlate}</Text>
                </View>

                <View style={styles.approvalInfo}>
                  <Text style={styles.approvalLabel}>Customer Approval:</Text>
                  <View style={[
                    styles.approvalBadge,
                    { backgroundColor: getApprovalStatusColor(workOrder.customerApprovalStatus).bg }
                  ]}>
                    <Text style={[
                      styles.approvalText,
                      { color: getApprovalStatusColor(workOrder.customerApprovalStatus).text }
                    ]}>
                      {workOrder.customerApprovalStatus === 'approved' ? 'APPROVED' :
                       workOrder.customerApprovalStatus === 'rejected' ? 'REJECTED' :
                       'PENDING'}
                    </Text>
                  </View>
                </View>

                <View style={styles.paymentInfo}>
                  <Text style={styles.paymentLabel}>Payment:</Text>
                  <View style={[
                    styles.paymentBadge,
                    { backgroundColor: workOrder.isPaid ? '#d1fae5' : '#fef3c7' }
                  ]}>
                    <Text style={[
                      styles.paymentText,
                      { color: workOrder.isPaid ? '#065f46' : '#92400e' }
                    ]}>
                      {workOrder.isPaid ? 'PAID' : 'PENDING'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.createdDate}>
                  Created: {new Date(workOrder.createdAt).toLocaleDateString()}
                </Text>
              </View>

              <View style={styles.workOrderFooter}>
                <TouchableOpacity
                  style={styles.viewButton}
                  onPress={() => onSelectWorkOrder(workOrder.id)}
                >
                  <Ionicons name="eye" size={16} color="#2563eb" />
                  <Text style={styles.viewButtonText}>View Details</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Status Change Modal */}
      <Modal
        visible={showStatusModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowStatusModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change Status</Text>
              <TouchableOpacity
                onPress={() => setShowStatusModal(false)}
                style={styles.modalCloseButton}
              >
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.statusOptions}>
              {statusOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={styles.statusOption}
                  onPress={() => selectedWorkOrderId && handleStatusChange(selectedWorkOrderId, option.value)}
                >
                  <Text style={styles.statusOptionText}>{option.label}</Text>
                  <Ionicons name="chevron-forward" size={20} color="#6b7280" />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 20,
    paddingTop: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1f2937',
  },
  filterButton: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
  },
  workOrdersList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#9ca3af',
    marginTop: 12,
  },
  workOrderCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  workOrderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  workOrderNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusDropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  workOrderContent: {
    gap: 8,
  },
  customerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
  },
  customerContact: {
    fontSize: 14,
    color: '#6b7280',
  },
  vehicleInfo: {
    flexDirection: 'row',
    gap: 16,
  },
  vehicleText: {
    fontSize: 14,
    color: '#6b7280',
  },
  approvalInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  approvalLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  approvalBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  approvalText: {
    fontSize: 10,
    fontWeight: '600',
  },
  paymentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paymentLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  paymentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  paymentText: {
    fontSize: 10,
    fontWeight: '600',
  },
  createdDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  workOrderFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 6,
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563eb',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  modalCloseButton: {
    padding: 4,
  },
  statusOptions: {
    padding: 20,
  },
  statusOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  statusOptionText: {
    fontSize: 16,
    color: '#1f2937',
  },
});

export default WorkOrderListScreen;