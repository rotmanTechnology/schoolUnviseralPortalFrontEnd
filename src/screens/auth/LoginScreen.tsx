import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, TouchableOpacity
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";

export default function LoginScreen({ navigation }: any) {
  const { login } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [credential, setCredential] = useState("");
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({
    identifier: "",
    credential: ""
  });

  const validate = () => {
    let valid = true;
    const newErrors = { identifier: "", credential: "" };

    if (!identifier.trim()) {
      newErrors.identifier = "Email or phone is required";
      valid = false;
    }

    if (!credential.trim()) {
      newErrors.credential = "Password or PIN is required";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleLogin = async () => {
    if (!validate()) return;

    setLoading(true);

    try {
      const response = await fetch(
        "http://172.20.10.8:8080/api/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier: identifier.trim(),
            credential: credential.trim()
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Login failed");
      }

      console.log("✅ LOGIN RESPONSE:", result);

      const { accessToken, role, schoolId } = result;

      if (!accessToken || !role) {
        throw new Error("Invalid server response");
      }

      // 🔥 ONLY CALL CONTEXT LOGIN
      await login(accessToken, role, schoolId || null);

    } catch (error: any) {
      setErrors(prev => ({
        ...prev,
        credential: error.message || "Login failed"
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>SchoolPortal</Text>
          <Text style={styles.subtitle}>Sign in to your account</Text>
        </View>

        <View style={styles.form}>
          <AppInput
            label="Email or Phone"
            value={identifier}
            onChangeText={setIdentifier}
            error={errors.identifier}
          />

          <AppInput
            label="Password"
            value={credential}
            onChangeText={setCredential}
            isPassword
            error={errors.credential}
          />

          <AppButton
            title="Login"
            onPress={handleLogin}
            loading={loading}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 20, flexGrow: 1, justifyContent: "center" },
  header: { marginBottom: 30, alignItems: "center" },
  title: { fontSize: 28, fontWeight: "bold" },
  subtitle: { color: "gray" },
  form: { gap: 15 }
});