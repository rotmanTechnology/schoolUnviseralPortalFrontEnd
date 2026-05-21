// src/screens/super/SuperAdminNavigator.tsx
import React from "react";
import {
  View, Text, TouchableOpacity,
  StyleSheet, Alert
} from "react-native";
import { createDrawerNavigator } from "@react-navigation/drawer";
// import { NavigationContainer } from "@react-navigation/native";
import { useAuth } from "../../context/AuthContext";
import SuperAdminDashboard from "./SuperAdminDashboard";
import SchoolListScreen from "./SchoolListScreen";
import CreateSchoolScreen from "./CreateSchoolScreen";
import LogoutButton from "../../components/LogoutButton";


const Drawer = createDrawerNavigator();

function CustomDrawer({ navigation }: any) {
  const { logout, user } = useAuth();

  const handleLogout = () => {
  Alert.alert(
    "Logout", "Are you sure?",
    [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          navigation.closeDrawer();
          await logout();
        }
      }
    ]
  );
};

  const menuItems = [
    { label: "Dashboard",   icon: "🏠", screen: "Dashboard" },
    { label: "All Schools", icon: "🏫", screen: "Schools" },
    { label: "Add School",  icon: "➕", screen: "CreateSchool" },
  ];

  return (
    <View style={styles.drawer}>
      <View style={styles.drawerHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>SA</Text>
        </View>
        <Text style={styles.drawerTitle}>Super Admin</Text>
        <Text style={styles.drawerSubtitle}>SchoolPortal</Text>
      </View>

      <View style={styles.menuItems}>
        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.screen}
            style={styles.menuItem}
            onPress={() => {
              navigation.navigate(item.screen);
              navigation.closeDrawer();
            }}
          >
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuLabel}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={styles.logoutItem}
        onPress={handleLogout}
      >
        <Text style={styles.menuIcon}>🚪</Text>
        <Text style={styles.logoutLabel}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}
export default function SuperAdminNavigator() {
  return (
    
      <Drawer.Navigator
        drawerContent={(props) => <CustomDrawer {...props} />}
        screenOptions={{
          headerStyle: { backgroundColor: "#2980b9" },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "700" },
          drawerStyle: { width: 280 },
          headerRight: () => <LogoutButton />,
        }}
      >
        <Drawer.Screen
          name="Dashboard"
          component={SuperAdminDashboard}
          options={{ title: "Super Admin Dashboard" }}
        />
        <Drawer.Screen
          name="Schools"
          component={SchoolListScreen}
          options={{ title: "All Schools" }}
        />
        <Drawer.Screen
          name="CreateSchool"
          component={CreateSchoolScreen}
          options={{ title: "Add New School" }}
        />
      </Drawer.Navigator>
   
  );
}

const styles = StyleSheet.create({
  drawer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  drawerHeader: {
    backgroundColor: "#2980b9",
    padding: 24,
    paddingTop: 50,
    alignItems: "center",
  },
  avatar: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.3)",
    justifyContent: "center", alignItems: "center",
    marginBottom: 12,
  },
  avatarText: {
    color: "#fff", fontSize: 22, fontWeight: "800",
  },
  drawerTitle: {
    color: "#fff", fontSize: 18, fontWeight: "700",
  },
  drawerSubtitle: {
    color: "rgba(255,255,255,0.75)", fontSize: 13,
    marginTop: 4,
  },
  menuItems: {
    flex: 1, paddingTop: 16,
  },
  menuItem: {
    flexDirection: "row", alignItems: "center",
    paddingVertical: 14, paddingHorizontal: 20,
    borderBottomWidth: 1, borderBottomColor: "#f0f4f8",
  },
  menuIcon: {
    fontSize: 20, marginRight: 16, width: 28,
  },
  menuLabel: {
    fontSize: 15, color: "#2c3e50", fontWeight: "500",
  },
  logoutItem: {
    flexDirection: "row", alignItems: "center",
    padding: 20, borderTopWidth: 1,
    borderTopColor: "#f0f4f8",
    marginBottom: 20,
  },
  logoutLabel: {
    fontSize: 15, color: "#e74c3c", fontWeight: "600",
  },
});