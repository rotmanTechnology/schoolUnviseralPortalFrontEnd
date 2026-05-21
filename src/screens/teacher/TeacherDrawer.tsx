import React from "react";
import {
  View, Text, TouchableOpacity,
  StyleSheet, Alert, ScrollView
} from "react-native";
import { createDrawerNavigator } from "@react-navigation/drawer";
// import { NavigationContainer } from "@react-navigation/native";
import { useAuth } from "../../context/AuthContext";
import TeacherDashboard from "./TeacherDashboard";
import AttendanceScreen from "./AttendanceScreen";
import ExcuseNotesScreen from "./ExcuseNotesScreen";
import ResultsScreen from "./ResultsScreen";
import TimetableScreen from "./TimetableScreen";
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
    { label: "Dashboard",      icon: "🏠", screen: "Dashboard" },
    { label: "Mark Attendance",icon: "📋", screen: "Attendance" },
    { label: "Excuse Notes",   icon: "📩", screen: "ExcuseNotes" },
    { label: "Results",        icon: "📊", screen: "Results" },
    { label: "Timetable",      icon: "📅", screen: "Timetable" },
  ];

  return (
    <View style={styles.drawer}>
      <View style={styles.drawerHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>T</Text>
        </View>
        <Text style={styles.drawerTitle}>Teacher</Text>
        <Text style={styles.drawerSubtitle}>
          SchoolPortal
        </Text>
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
      </View>
    </View>
  );
}

export default function TeacherNavigator() {
  // const { logout } = useAuth();

  return (
   
      <Drawer.Navigator
        drawerContent={(props) => <CustomDrawer {...props} />}
        screenOptions={{
          headerStyle: { backgroundColor: "#27ae60" },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "700" },
          drawerStyle: { width: 280 },
          headerRight: () => <LogoutButton />,
        }}
              >
        <Drawer.Screen
          name="Dashboard"
          component={TeacherDashboard}
          options={{ title: "Teacher Dashboard" }}
        />
        <Drawer.Screen
          name="Attendance"
          component={AttendanceScreen}
          options={{ title: "Mark Attendance" }}
        />
        <Drawer.Screen
          name="ExcuseNotes"
          component={ExcuseNotesScreen}
          options={{ title: "Excuse Notes" }}
        />
        <Drawer.Screen
          name="Results"
          component={ResultsScreen}
          options={{ title: "Results" }}
        />
        <Drawer.Screen
          name="Timetable"
          component={TimetableScreen}
          options={{ title: "Timetable" }}
        />
      </Drawer.Navigator>
    
  );
}

const styles = StyleSheet.create({
  drawer: { flex: 1, backgroundColor: "#fff" },
  drawerHeader: {
    backgroundColor: "#27ae60",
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
  divider: { height: 1, backgroundColor: "#f0f4f8", marginBottom: 4 },
  logoutItem: {
    flexDirection: "row", alignItems: "center",
    paddingVertical: 16, paddingHorizontal: 20,
  },
  logoutLabel: {
    fontSize: 15, color: "#e74c3c", fontWeight: "600",
  },
});