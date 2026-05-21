import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, Alert
} from "react-native";
import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";
import { linkChild } from "../../api/parent";

export default function LinkChildScreen() {
  const [passportId, setPassportId] = useState("");
  const [loading, setLoading]       = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg]     = useState("");

  const handleLink = async () => {
    if (!passportId.trim()) {
      setErrorMsg("Student Passport ID is required");
      return;
    }
    setLoading(true);
    setSuccessMsg("");
    setErrorMsg("");
    try {
      const result = await linkChild(passportId.trim());
      setSuccessMsg(
        `✅ Child linked successfully!\n` +
        `You now have ${result.totalChildren} ` +
        `child${result.totalChildren !== 1 ? "ren" : ""} linked.`
      );
      setPassportId("");
    } catch (e: any) {
      setErrorMsg(
        e.response?.data?.message ||
        e.message ||
        "Failed to link child. Check the passport ID."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>
          🔗 How to link a child
        </Text>
        <Text style={styles.infoText}>
          Ask your child's school for their{" "}
          <Text style={styles.bold}>Student Passport ID</Text>.
          {"\n\n"}
          The ID looks like: <Text style={styles.mono}>
            SP-A1B2C3D4
          </Text>
          {"\n\n"}
          Your phone number must match what the school
          recorded during registration.
        </Text>
      </View>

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

      <AppInput
        label="Student Passport ID"
        placeholder="e.g. SP-A1B2C3D4"
        value={passportId}
        onChangeText={(v) => setPassportId(v.toUpperCase())}
        autoCapitalize="characters"
      />

      <AppButton
        title="Link Child"
        onPress={handleLink}
        loading={loading}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20, paddingBottom: 60,
    backgroundColor: "#f0f4f8", flexGrow: 1,
  },
  infoBox: {
    backgroundColor: "#f5eef8", borderRadius: 12,
    padding: 16, marginBottom: 24,
    borderLeftWidth: 4, borderLeftColor: "#8e44ad",
  },
  infoTitle: {
    fontSize: 15, fontWeight: "700",
    color: "#2c3e50", marginBottom: 10,
  },
  infoText: {
    fontSize: 13, color: "#2c3e50", lineHeight: 22,
  },
  bold: { fontWeight: "700" },
  mono: {
    fontFamily: "monospace",
    backgroundColor: "#e8daef",
    color: "#8e44ad",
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