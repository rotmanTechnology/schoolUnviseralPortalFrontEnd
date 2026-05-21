import React from "react";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthProvider, useAuth } from "./src/context/AuthContext";

// Auth screens
import LoginScreen from "./src/screens/auth/LoginScreen";
import ForgotPasswordScreen from "./src/screens/auth/ForgotPasswordScreen";

// Role navigators
import SuperAdminDrawer from "./src/screens/super/SuperAdminDrawer";
import AdminDrawer from "./src/screens/admin/AdminDrawer";
import TeacherDrawer from "./src/screens/teacher/TeacherDrawer";
import ParentDrawer from "./src/screens/parent/ParentDrawer";


const Stack = createStackNavigator();

function AppNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f0f4f8"
      }}>
        <ActivityIndicator size="large" color="#2980b9" />
      </View>
    );
  }

  const role = user?.role;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        </>
      ) : (
        <>
          {role === "SUPER_ADMIN" && (
            <Stack.Screen name="SuperAdmin" component={SuperAdminDrawer} />
          )}

          {(role === "SCHOOL_ADMIN" ||
            role === "SCHOOL_ADMIN_MAKER" ||
            role === "SCHOOL_ADMIN_CHECKER") && (
            <Stack.Screen name="Admin" component={AdminDrawer} />
          )}

          {role === "TEACHER" && (
            <Stack.Screen name="Teacher" component={TeacherDrawer} />
          )}

          {role === "PARENT" && (
            <Stack.Screen name="Parent" component={ParentDrawer} />
          )}

          {/* SAFETY FALLBACK */}
          {![
            "SUPER_ADMIN",
            "SCHOOL_ADMIN",
            "SCHOOL_ADMIN_MAKER",
            "SCHOOL_ADMIN_CHECKER",
            "TEACHER",
            "PARENT"
          ].includes(role || "") && (
            <Stack.Screen name="Admin" component={AdminDrawer} />
          )}
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}