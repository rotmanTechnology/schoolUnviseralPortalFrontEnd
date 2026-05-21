// src/screens/auth/ForgotPasswordScreen.tsx
import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, Alert,
  TouchableOpacity
} from "react-native";
import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";

export default function ForgotPasswordScreen({
  navigation
}: any) {
  const [email, setEmail]     = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);
  const [error, setError]     = useState("");

  const handleSubmit = async () => {
    if (!email.trim()) {
      setError("Email address is required");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const response = await fetch(
        "http://172.20.10.8:8080/api/auth/forgot-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() })
        }
      );
      setSent(true);
    } catch (e) {
      Alert.alert("Error", "Something went wrong.");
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
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>← Back to Login</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Reset Password</Text>

        {sent ? (
          <View style={styles.successBox}>
            <Text style={styles.successTitle}>
              Check your email
            </Text>
            <Text style={styles.successText}>
              A reset link has been sent if this email
              is registered.
            </Text>
            <AppButton
              title="Back to Login"
              onPress={() => navigation.goBack()}
            />
          </View>
        ) : (
          <View style={styles.form}>
            <Text style={styles.description}>
              Enter your email and we will send you
              a reset link.
            </Text>
            <AppInput
              label="Email Address"
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              error={error}
            />
            <AppButton
              title="Send Reset Link"
              onPress={handleSubmit}
              loading={loading}
            />
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },
  container: {
    flexGrow: 1, paddingHorizontal: 24, paddingVertical: 40,
  },
  backButton: { marginBottom: 24 },
  backText: {
    color: "#2980b9", fontSize: 15, fontWeight: "600",
  },
  title: {
    fontSize: 26, fontWeight: "800",
    color: "#2c3e50", marginBottom: 24,
  },
  description: {
    color: "#7f8c8d", fontSize: 14,
    lineHeight: 22, marginBottom: 20,
  },
  form: {
    backgroundColor: "#fff", borderRadius: 16,
    padding: 24, elevation: 3,
  },
  successBox: {
    backgroundColor: "#fff", borderRadius: 16,
    padding: 32, alignItems: "center", elevation: 3,
  },
  successTitle: {
    fontSize: 20, fontWeight: "700",
    color: "#2c3e50", marginBottom: 12,
  },
  successText: {
    color: "#7f8c8d", fontSize: 14,
    textAlign: "center", lineHeight: 22, marginBottom: 24,
  },
});