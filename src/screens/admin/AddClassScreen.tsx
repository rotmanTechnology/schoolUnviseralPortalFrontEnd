import React, { useState } from "react";
import {
  View, StyleSheet, ScrollView, Alert, Text
} from "react-native";
import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";
import { submitCreateClass } from "../../api/admin";

export default function AddClassScreen({ navigation }: any) {
  const [grade, setGrade]           = useState("");
  const [section, setSection]       = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [term, setTerm]             = useState("");
  const [loading, setLoading]       = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg]     = useState("");

  const handleSubmit = async () => {
    if (!grade || !section || !academicYear || !term) {
      setErrorMsg("All fields are required");
      return;
    }
    setLoading(true);
    setSuccessMsg("");
    setErrorMsg("");
    try {
      const result = await submitCreateClass({
        grade, section, academicYear,
        currentTerm: term.toUpperCase()
      });
      setSuccessMsg(
        `✅ Class creation submitted!\n` +
        `Action ID: ${result.actionId}\n\n` +
        `Awaiting checker approval.`
      );
      setGrade(""); setSection("");
      setAcademicYear(""); setTerm("");
    } catch (e: any) {
      setErrorMsg(e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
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

      <Text style={styles.sectionTitle}>
        Submit New Class
      </Text>
      <AppInput
        label="Grade"
        placeholder="e.g. JSS1, Primary 3, SSS2"
        value={grade}
        onChangeText={setGrade}
      />
      <AppInput
        label="Section"
        placeholder="e.g. A, B, C"
        value={section}
        onChangeText={setSection}
      />
      <AppInput
        label="Academic Year"
        placeholder="e.g. 2025/2026"
        value={academicYear}
        onChangeText={setAcademicYear}
      />
      <AppInput
        label="Current Term"
        placeholder="FIRST, SECOND or THIRD"
        value={term}
        onChangeText={setTerm}
      />
      <AppButton
        title="Submit for Approval"
        onPress={handleSubmit}
        loading={loading}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20, paddingBottom: 40,
    backgroundColor: "#f0f4f8", flexGrow: 1,
  },
  sectionTitle: {
    fontSize: 18, fontWeight: "700",
    color: "#2c3e50", marginBottom: 20,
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