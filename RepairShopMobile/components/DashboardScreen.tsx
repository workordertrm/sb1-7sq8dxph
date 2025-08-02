import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

const DashboardScreen: React.FC = () => {
  const { workOrders, customers, users, currentUser } = useApp();
  const [vehicleSearchTerm, setVehicleSearchTerm] = useState('');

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
      icon: 'document-text',
      color: '#3b82f6',
      bgColor: '#dbeafe',
    },
    {
      title: 'In Progress',
      value: stats.inProgressWorkOrders,
      icon: 'time',
      color: '#f59e0b',
      bgColor: '#fef3c7',
    },
    {
      title: 'Completed',
      value: stats.completedWorkOrders,
      icon: 'checkmark-circle',
      color: '#10b981',
      bgColor: '#d1fae5',
    },
    {
      title: 'Pending',
      value: stats.pendingWorkOrders,
      icon: 'alert-circle',
      color: '#f97316',
      bgColor: '#fed7aa',
    },
    {
      title: 'Waiting for Parts',
      value: stats.waitingForPartsWorkOrders,
      icon: 'time',
      color: '#ef4444',
      bgColor: '#fecaca',
    },
    {
      title: 'Paid',
      value: stats.paidWorkOrders,
      icon: 'checkmark-circle',
      color: '#059669',
      bgColor: '#a7f3d0',
    },
  ];

  if (currentUser?.role === 'admin') {
    statCards.push(
      {
        title: 'Total Customers',
        value: stats.totalCustomers,
        icon: 'people',
        color: '#8b5cf6',
        bgColor: '#e9d5ff',
      },
      {
        title: 'Total Users',
        value: stats.totalUsers,
        icon: 'people',
        color: '#6366f1',
        bgColor: '#e0e7ff',
      }
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return '#10b981';
      case 'in_progress':
        return '#f59e0b';
      case 'pending':
        return '#6b7280';
      default:
        return '#6b7280';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>Welcome back, {currentUser?.name}</Text>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        {statCards.map((card, index) => (
          <View key={index} style={styles.statCard}>
            <View style={styles.statContent}>
              <View>
                <Text style={styles.statTitle}>{card.title}</Text>
                <Text style={styles.statValue}>{card.value}</Text>
              </View>
              <View style={[styles.statIcon, { backgroundColor: card.bgColor }]}>
                <Ionicons name={card.icon as any} size={24} color={card.color} />
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Vehicle Search */}
      <View style={styles.searchCard}>
        <Text style={styles.sectionTitle}>Quick Vehicle Search</Text>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by VIN (last 6 digits), unit number, or license plate..."
            value={vehicleSearchTerm}
            onChangeText={setVehicleSearchTerm}
          />
        </View>
        
        {vehicleSearchTerm && filteredWorkOrdersByVehicle.length > 0 && (
          <View style={styles.searchResults}>
            <Text style={styles.searchResultsTitle}>
              Found {filteredWorkOrdersByVehicle.length} work order(s):
            </Text>
            {filteredWorkOrdersByVehicle.slice(0, 5).map((workOrder) => (
              <View key={workOrder.id} style={styles.searchResultItem}>
                <View style={styles.searchResultContent}>
                  <Text style={styles.searchResultTitle}>WO-{workOrder.workOrderNumber}</Text>
                  <Text style={styles.searchResultSubtitle}>
                    {workOrder.customer.companyName} | Unit: {workOrder.vehicle.unitNumber}
                  </Text>
                  <Text style={styles.searchResultDetails}>
                    VIN: ...{workOrder.vehicle.vinNumber.slice(-6)} | License: {workOrder.vehicle.licensePlate}
                  </Text>
                </View>
                <View style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(workOrder.status) + '20' }
                ]}>
                  <Text style={[
                    styles.statusText,
                    { color: getStatusColor(workOrder.status) }
                  ]}>
                    {workOrder.status.replace('_', ' ').toUpperCase()}
                  </Text>
                </View>
              </View>
            ))}
            {filteredWorkOrdersByVehicle.length > 5 && (
              <Text style={styles.moreResults}>
                And {filteredWorkOrdersByVehicle.length - 5} more results...
              </Text>
            )}
          </View>
        )}
        
        {vehicleSearchTerm && filteredWorkOrdersByVehicle.length === 0 && (
          <View style={styles.noResults}>
            <Text style={styles.noResultsText}>
              No vehicles found matching "{vehicleSearchTerm}"
            </Text>
          </View>
        )}
      </View>

      {/* Recent Work Orders */}
      <View style={styles.recentCard}>
        <Text style={styles.sectionTitle}>Recent Work Orders</Text>
        {getRecentWorkOrders().length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="construct" size={48} color="#d1d5db" />
            <Text style={styles.emptyStateText}>No work orders yet</Text>
          </View>
        ) : (
          <View style={styles.workOrdersList}>
            {getRecentWorkOrders().map((workOrder) => (
              <View key={workOrder.id} style={styles.workOrderItem}>
                <View style={styles.workOrderContent}>
                  <Text style={styles.workOrderTitle}>WO-{workOrder.workOrderNumber}</Text>
                  <Text style={styles.workOrderSubtitle}>{workOrder.customer.companyName}</Text>
                  <Text style={styles.workOrderDate}>
                    {new Date(workOrder.createdAt).toLocaleDateString()}
                  </Text>
                </View>
                <View style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(workOrder.status) + '20' }
                ]}>
                  <Text style={[
                    styles.statusText,
                    { color: getStatusColor(workOrder.status) }
                  ]}>
                    {workOrder.status.replace('_', ' ').toUpperCase()}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    marginRight: '2%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statTitle: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1f2937',
  },
  searchResults: {
    marginTop: 16,
  },
  searchResultsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  searchResultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    marginBottom: 8,
  },
  searchResultContent: {
    flex: 1,
  },
  searchResultTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  searchResultSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  searchResultDetails: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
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
  moreResults: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 8,
  },
  noResults: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  noResultsText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  recentCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#9ca3af',
    marginTop: 12,
  },
  workOrdersList: {
    gap: 12,
  },
  workOrderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  workOrderContent: {
    flex: 1,
  },
  workOrderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  workOrderSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  workOrderDate: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
});

export default DashboardScreen;