
import React from "react";
import {
  View, Text, TouchableOpacity,
  StyleSheet, Alert, ScrollView
} from "react-native";
import { createDrawerNavigator } from "@react-navigation/drawer";
// import { NavigationContainer } from "@react-navigation/native";
import { useAuth } from "../../context/AuthContext";
import ParentDashboard from "./ParentDashboard";
import ChildAttendanceScreen from "./ChildAttendanceScreen";
import ChildResultsScreen from "./ChildResultsScreen";
import ChildTimetableScreen from "./ChildTimetableScreen";
import ChildFeesScreen from "./ChildFeesScreen";
import LinkChildScreen from "./LinkChildScreen";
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
    { label: "Dashboard",    icon: "🏠", screen: "Dashboard" },
    { label: "Attendance",   icon: "📋", screen: "Attendance" },
    { label: "Results",      icon: "📊", screen: "Results" },
    { label: "Timetable",    icon: "📅", screen: "Timetable" },
    { label: "Fees",         icon: "💰", screen: "Fees" },
    { label: "Link Child",   icon: "🔗", screen: "LinkChild" },
  ];

  return (
    <View style={styles.drawer}>
      <View style={styles.drawerHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>P</Text>
        </View>
        <Text style={styles.drawerTitle}>Parent Portal</Text>
        <Text style={styles.drawerSubtitle}>SchoolPortal</Text>
      </View>
      <ScrollView style={styles.menuScroll}>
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
      </ScrollView>
      <View style={styles.bottomSection}>
        <View style={styles.divider} />
        <TouchableOpacity
          style={styles.logoutItem}
          onPress={handleLogout}
        >
          <Text style={styles.menuIcon}>🚪</Text>
          <Text style={styles.logoutLabel}>Logout</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => console.log("WORKING BUTTON")}>
          <Text>TEST</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function ParentNavigator() {
  const { logout } = useAuth();

  return (
    
      <Drawer.Navigator
        drawerContent={(props) => <CustomDrawer {...props} />}
        screenOptions={{
          headerStyle: { backgroundColor: "#8e44ad" },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "700" },
          drawerStyle: { width: 280 },
          headerRight: () => (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <LogoutButton />
            </View>
          ),
        }}
      >
        <Drawer.Screen
          name="Dashboard"
          component={ParentDashboard}
          options={{ title: "Parent Dashboard" }}
        />
        <Drawer.Screen
          name="Attendance"
          component={ChildAttendanceScreen}
          options={{ title: "Attendance" }}
        />
        <Drawer.Screen
          name="Results"
          component={ChildResultsScreen}
          options={{ title: "Results" }}
        />
        <Drawer.Screen
          name="Timetable"
          component={ChildTimetableScreen}
          options={{ title: "Timetable" }}
        />
        <Drawer.Screen
          name="Fees"
          component={ChildFeesScreen}
          options={{ title: "Fees" }}
        />
        <Drawer.Screen
          name="LinkChild"
          component={LinkChildScreen}
          options={{ title: "Link Child" }}
        />
      </Drawer.Navigator>
    
  );
}

const styles = StyleSheet.create({
  drawer: { flex: 1, backgroundColor: "#fff" },
  drawerHeader: {
    backgroundColor: "#8e44ad",
    padding: 24, paddingTop: 50, alignItems: "center",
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
    color: "rgba(255,255,255,0.75)", fontSize: 13, marginTop: 4,
  },
  menuScroll: { flex: 1 },
  menuItem: {
    flexDirection: "row", alignItems: "center",
    paddingVertical: 14, paddingHorizontal: 20,
    borderBottomWidth: 1, borderBottomColor: "#f0f4f8",
  },
  menuIcon: { fontSize: 20, marginRight: 16, width: 28 },
  menuLabel: {
    fontSize: 15, color: "#2c3e50", fontWeight: "500",
  },
  bottomSection: { paddingBottom: 30 },
  divider: {
    height: 1, backgroundColor: "#f0f4f8", marginBottom: 4,
  },
  logoutItem: {
    flexDirection: "row", alignItems: "center",
    paddingVertical: 16, paddingHorizontal: 20,
  },
  logoutLabel: {
    fontSize: 15, color: "#e74c3c", fontWeight: "600",
  },
});