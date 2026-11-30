import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import AdminDashboard from '../../screens/Admin/AdminDashboard';
import AdminUsers from '../../screens/Admin/AdminUsers';
import AdminBookings from '../../screens/Admin/AdminBookings';
import AdminTrips from '../../screens/Admin/AdminTrips';
import AdminTrucks from '../../screens/Admin/AdminTrucks';
import AdminReports from '../../screens/Admin/AdminReports';
import AdminManage from '../../screens/Admin/AdminManage';

export type AdminStackParamList = {
  AdminDashboard: undefined;
  AdminUsers: undefined;
  AdminBookings: undefined;
  AdminTrips: undefined;
  AdminTrucks: undefined;
  AdminReports: undefined;
  AdminManage: undefined;
};

const Stack = createNativeStackNavigator<AdminStackParamList>();

const AdminNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="AdminDashboard"
      screenOptions={{headerShown: false}}>
      <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
      <Stack.Screen name="AdminUsers" component={AdminUsers} />
      <Stack.Screen name="AdminBookings" component={AdminBookings} />
      <Stack.Screen name="AdminTrips" component={AdminTrips} />
      <Stack.Screen name="AdminTrucks" component={AdminTrucks} />
      <Stack.Screen name="AdminReports" component={AdminReports} />
      <Stack.Screen name="AdminManage" component={AdminManage} />
    </Stack.Navigator>
  );
};

export default AdminNavigator;
