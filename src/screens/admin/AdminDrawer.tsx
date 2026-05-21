import React from "react";
import {
  View, Text, TouchableOpacity,
  StyleSheet, Alert, ScrollView
} from "react-native";
import LogoutButton from "../../components/LogoutButton";

import { createDrawerNavigator } from "@react-navigation/drawer";
// import { NavigationContainer } from "@react-navigation/native";
import { useAuth } from "../../context/AuthContext";
import AdminDashboard from "./AdminDashboard";
import ClassListScreen from "./ClassListScreen";
import TeacherListScreen from "./TeacherListScreen";
import StudentListScreen from "./StudentListScreen";
import PendingApprovalsScreen from "./PendingApprovalsScreen";
import FeeManagementScreen from "./FeeManagementScreen";
import StaffManagementScreen from "./StaffManagementScreen";
import AddClassScreen from "./AddClassScreen";
import AddTeacherScreen from "./AddTeacherScreen";
import AddStudentScreen from "./AddStudentScreen";
import EditStudentScreen from "./EditStudentScreen";
import ClassStudentsScreen from "./ClassStudentsScreen";
import EditTeacherScreen from "./EditTeacherScreen";
import AssignStudentScreen from "./AssignStudentScreen";
import AssignTeacherScreen from "./AssignTeacherScreen";
// Add imports
import ScoreConfigScreen from "./ScoreConfigScreen";
import BulkUploadScreen from "./BulkUploadScreen";
import TermPromotionScreen from "./TermPromotionScreen";
import StudentProfileScreen from "./StudentProfileScreen";



const Drawer = createDrawerNavigator();

function CustomDrawer({ navigation }: any) {
  const { logout, user } = useAuth(); // ← removed logout, not needed here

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
            await logout(); // ← uses stable ref
          }
        }
      ]
    );
  };

  const getRoleLabel = () => {
    switch (user?.role) {
      case "SCHOOL_ADMIN":         return "School Admin";
      case "SCHOOL_ADMIN_MAKER":   return "Admin Maker";
      case "SCHOOL_ADMIN_CHECKER": return "Admin Checker";
      default: return "Admin";
    }
  };

  const isAdmin   = user?.role === "SCHOOL_ADMIN";
  const isMaker   = user?.role === "SCHOOL_ADMIN_MAKER" || isAdmin;
  const isChecker = user?.role === "SCHOOL_ADMIN_CHECKER" || isAdmin;

  const menuItems = [
    { label: "Dashboard",        icon: "🏠", screen: "Dashboard",  show: true },
    { label: "Classes",          icon: "🏫", screen: "Classes",    show: true },
    { label: "Teachers",         icon: "👨‍🏫", screen: "Teachers",   show: true },
    { label: "Students",         icon: "👨‍🎓", screen: "Students",   show: true },
    { label: "Pending Approvals",icon: "⏳", screen: "Approvals",  show: isChecker },
    { label: "Fee Management",   icon: "💰", screen: "Fees",       show: isAdmin || isMaker },
    { label: "Staff Management", icon: "👥", screen: "Staff",      show: isAdmin },
    // Add to menuItems array after "Fee Management"
{
  label: "Score Config",
  icon: "⚙️",
  screen: "ScoreConfig",
  show: isAdmin || isMaker,
},
{
  label: "Bulk Upload",
  icon: "📤",
  screen: "BulkUpload",
  show: isAdmin || isMaker,
},
{
  label: "Term Promotion",
  icon: "🎓",
  screen: "Promotion",
  show: isAdmin || isMaker,
},
  ].filter(item => item.show);

  return (
    <View style={styles.drawer}>
      {/* Header */}
      <View style={styles.drawerHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {getRoleLabel().charAt(0)}
          </Text>
        </View>
        <Text style={styles.drawerTitle}>
          {getRoleLabel()}
        </Text>
        <Text style={styles.drawerSubtitle}>
          SchoolPortal
        </Text>
      </View>

      {/* Scrollable Menu Items */}
      <ScrollView
        style={styles.menuScroll}
        showsVerticalScrollIndicator={false}
      >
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

      
    
    </View>
  );
}

// ── Staff button — only shown for SCHOOL_ADMIN ─────────
function StaffButton({ navigation }: any) {
  const { user } = useAuth();
  if (user?.role !== "SCHOOL_ADMIN") return null;
  return (
    <TouchableOpacity
      onPress={() => navigation.navigate("Staff")}
      style={{
        marginRight: 12,
        backgroundColor: "rgba(255,255,255,0.2)",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 16,
      }}
    >
      <Text style={{
        color: "#fff", fontSize: 13, fontWeight: "600"
      }}>
        👥 Staff
      </Text>

           
    </TouchableOpacity>

    
    
  );
}

export default function AdminNavigator() {
  return (
    
      <Drawer.Navigator
        drawerContent={(props) => <CustomDrawer {...props} />}
        screenOptions={({ navigation }) => ({
          headerStyle: { backgroundColor: "#2980b9" },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "700" },
          drawerStyle: { width: 280 },
          headerRight: () => (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <StaffButton navigation={navigation} />
              <LogoutButton />
            </View>
          ),
        })}
      >
        <Drawer.Screen
          name="Dashboard"
          component={AdminDashboard}
          options={{ title: "School Dashboard" }}
        />
        <Drawer.Screen
          name="Classes"
          component={ClassListScreen}
          options={{ title: "Classes" }}
        />
        <Drawer.Screen
          name="Teachers"
          component={TeacherListScreen}
          options={{ title: "Teachers" }}
        />
        <Drawer.Screen
          name="Students"
          component={StudentListScreen}
          options={{ title: "Students" }}
        />
        <Drawer.Screen
          name="Approvals"
          component={PendingApprovalsScreen}
          options={{ title: "Pending Approvals" }}
        />
        <Drawer.Screen
          name="Fees"
          component={FeeManagementScreen}
          options={{ title: "Fee Management" }}
        />
        <Drawer.Screen
          name="Staff"
          component={StaffManagementScreen}
          options={{ title: "Staff Management" }}
        />
        <Drawer.Screen
          name="AddClass"
          component={AddClassScreen}
          options={{
            title: "Add Class",
            drawerItemStyle: { display: "none" }
          }}
        />
        <Drawer.Screen
          name="AddTeacher"
          component={AddTeacherScreen}
          options={{
            title: "Add Teacher",
            drawerItemStyle: { display: "none" }
          }}
        />
        <Drawer.Screen
          name="AddStudent"
          component={AddStudentScreen}
          options={{
            title: "Add Student",
            drawerItemStyle: { display: "none" }
          }}
        />
        <Drawer.Screen
        name="EditStudent"
        component={EditStudentScreen}
        options={{
          title: "Edit Student",
          drawerItemStyle: { display: "none" }
        }}
      />
      <Drawer.Screen
        name="EditTeacher"
        component={EditTeacherScreen}
        options={{
          title: "Edit Teacher",
          drawerItemStyle: { display: "none" }
        }}
      />

      <Drawer.Screen
        name="AssignStudent"
        component={AssignStudentScreen}
        options={{
          title: "Assign Student",
          drawerItemStyle: { display: "none" }
        }}
      />
      <Drawer.Screen
        name="StudentProfile"
        component={StudentProfileScreen}
        options={{
          title: "Student Profile",
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="AssignTeacher"
        component={AssignTeacherScreen}
        options={{
          title: "Assign Teacher",
          drawerItemStyle: { display: "none" }
        }}
      />
      <Drawer.Screen
        name="ClassStudents"
        component={ClassStudentsScreen}
        options={{
          title: "Class Students",
          drawerItemStyle: { display: "none" },
        }}
      />
      </Drawer.Navigator>
    
  );
}

const styles = StyleSheet.create({
  drawer: {
    flex: 1, backgroundColor: "#fff",
  },
  drawerHeader: {
    backgroundColor: "#2980b9",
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
    color: "rgba(255,255,255,0.75)",
    fontSize: 13, marginTop: 4,
  },
  menuScroll: { flex: 1 },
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