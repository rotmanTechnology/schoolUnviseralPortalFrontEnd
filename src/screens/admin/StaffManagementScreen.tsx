import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity
} from "react-native";
import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";
import { createMaker, createChecker } from "../../api/admin";

export default function StaffManagementScreen() {
  const [tab, setTab] = useState<"maker"|"checker">("maker");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg]     = useState("");

  const handleCreate = async () => {
    if (!email || !password) {
      setErrorMsg("Email and password are required");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    setSuccessMsg("");
    setErrorMsg("");
    try {
      if (tab === "maker") {
        await createMaker(email, password);
      } else {
        await createChecker(email, password);
      }
      setSuccessMsg(
        `✅ ${tab === "maker" ? "Maker" : "Checker"} ` +
        `created successfully!\n` +
        `Email: ${email}`
      );
      setEmail("");
      setPassword("");
    } catch (e: any) {
      setErrorMsg(e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.flex}>
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab,
            tab === "maker" && styles.activeTab]}
          onPress={() => {
            setTab("maker");
            setSuccessMsg("");
            setErrorMsg("");
          }}
        >
          <Text style={[styles.tabText,
            tab === "maker" && styles.activeTabText]}>
            ✏️ Create Maker
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab,
            tab === "checker" && styles.activeTab]}
          onPress={() => {
            setTab("checker");
            setSuccessMsg("");
            setErrorMsg("");
          }}
        >
          <Text style={[styles.tabText,
            tab === "checker" && styles.activeTabText]}>
            ✅ Create Checker
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {successMsg ? (
          <View style={styles.successBox}>
            <Text style={styles.successText}>{successMsg}</Text>
          </View>
        ) : null}
        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>
            {tab === "maker"
              ? "ℹ️ About Makers"
              : "ℹ️ About Checkers"}
          </Text>
          <Text style={styles.infoText}>
            {tab === "maker"
              ? "Makers can submit requests to create or remove classes, teachers, and students. All submissions require Checker approval before taking effect."
              : "Checkers review and approve or reject requests submitted by Makers. They cannot submit changes themselves."}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>
          Create {tab === "maker" ? "Maker" : "Checker"}
        </Text>
        <AppInput
          label="Email Address"
          placeholder="staff@school.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />
        <AppInput
          label="Temporary Password"
          placeholder="Min 8 characters"
          value={password}
          onChangeText={setPassword}
          isPassword
        />
        <AppButton
          title={`Create ${tab === "maker"
            ? "Maker" : "Checker"}`}
          onPress={handleCreate}
          loading={loading}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },
  tabs: {
    flexDirection: "row", backgroundColor: "#fff",
    elevation: 2,
  },
  tab: {
    flex: 1, paddingVertical: 14, alignItems: "center",
    borderBottomWidth: 3, borderBottomColor: "transparent",
  },
  activeTab: { borderBottomColor: "#2980b9" },
  tabText: {
    fontSize: 14, fontWeight: "600", color: "#7f8c8d",
  },
  activeTabText: { color: "#2980b9" },
  content: { padding: 20, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 18, fontWeight: "700",
    color: "#2c3e50", marginBottom: 20,
  },
  infoBox: {
    backgroundColor: "#ebf5fb", borderRadius: 12,
    padding: 16, marginBottom: 20,
    borderLeftWidth: 4, borderLeftColor: "#2980b9",
  },
  infoTitle: {
    fontSize: 14, fontWeight: "700",
    color: "#2c3e50", marginBottom: 8,
  },
  infoText: {
    fontSize: 13, color: "#2c3e50", lineHeight: 20,
  },
  successBox: {
    backgroundColor: "#eafaf1", borderRadius: 12,
    padding: 16, marginBottom: 16,
    borderLeftWidth: 4, borderLeftColor: "#27ae60",
  },
  successText: { color: "#1e8449", fontSize: 14, lineHeight: 22 },
  errorBox: {
    backgroundColor: "#fdecea", borderRadius: 12,
    padding: 16, marginBottom: 16,
    borderLeftWidth: 4, borderLeftColor: "#e74c3c",
  },
  errorText: { color: "#c0392b", fontSize: 14 },
});