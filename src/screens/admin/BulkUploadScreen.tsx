import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, Platform
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";
import apiClient from "../../api/client";

export default function BulkUploadScreen() {
  const [tab, setTab] = useState<"students" | "teachers">(
    "students"
  );
  const [file, setFile]             = useState<any>(null);
  const [classRoomId, setClassRoomId] = useState("");
  const [loading, setLoading]       = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg]     = useState("");
  const [results, setResults]       = useState<any>(null);

  const pickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "text/csv",
          "application/vnd.openxmlformats-officedocument" +
          ".spreadsheetml.sheet",
          "application/vnd.ms-excel",
          "*/*"
        ],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setFile(result.assets[0]);
        setSuccessMsg("");
        setErrorMsg("");
        setResults(null);
      }
    } catch (e) {
      Alert.alert("Error", "Failed to pick file");
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setErrorMsg("Please select a file first");
      return;
    }
    if (tab === "students" && !classRoomId.trim()) {
      setErrorMsg("Class ID is required for student upload");
      return;
    }

    setLoading(true);
    setSuccessMsg("");
    setErrorMsg("");
    setResults(null);

    try {
      const formData = new FormData();

      // Append file
      formData.append("file", {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || "application/octet-stream",
      } as any);

      if (tab === "students") {
        formData.append("classRoomId", classRoomId.trim());
      }

      const endpoint = tab === "students"
        ? "/api/maker/bulk/students"
        : "/api/maker/bulk/teachers";

      const response = await apiClient.post(
        endpoint, formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const data = response.data;
      setResults(data);

      if (data.errors?.length > 0) {
        setSuccessMsg(
          `✅ ${data.submitted} submitted for approval`
        );
        setErrorMsg(
          `⚠️ ${data.errors.length} rows had errors`
        );
      } else {
        setSuccessMsg(
          `✅ ${data.submitted} records submitted for approval!`
        );
      }

      // Reset
      setFile(null);
      setClassRoomId("");

    } catch (e: any) {
      setErrorMsg(
        e.response?.data?.message ||
        e.message ||
        "Upload failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const getTemplate = (type: "students" | "teachers") => {
    if (type === "students") {
      return (
        "firstName,lastName,middleName,dateOfBirth," +
        "gender,address,bloodGroup," +
        "parentPhoneNumber,medicalNotes\n" +
        "John,Doe,James,2015-03-12,MALE," +
        "12 Bodija Estate,O+,08012345678,None"
      );
    }
    return (
      "firstName,lastName,email,phoneNumber," +
      "subject,classRoomId,address,dateOfBirth,password\n" +
      "Amaka,Okafor,amaka@school.com," +
      "08098765432,Mathematics,,Ibadan," +
      "1990-01-15,TempPass@123"
    );
  };

  return (
    <View style={styles.flex}>
      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab,
            tab === "students" && styles.activeTab]}
          onPress={() => {
            setTab("students");
            setFile(null);
            setResults(null);
            setSuccessMsg("");
            setErrorMsg("");
          }}
        >
          <Text style={[styles.tabText,
            tab === "students" && styles.activeTabText]}>
            👨‍🎓 Students
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab,
            tab === "teachers" && styles.activeTab]}
          onPress={() => {
            setTab("teachers");
            setFile(null);
            setResults(null);
            setSuccessMsg("");
            setErrorMsg("");
          }}
        >
          <Text style={[styles.tabText,
            tab === "teachers" && styles.activeTabText]}>
            👨‍🏫 Teachers
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>

        {/* CSV Template */}
        <View style={styles.templateBox}>
          <Text style={styles.templateTitle}>
            📋 Required CSV/Excel columns:
          </Text>
          <Text style={styles.templateText}>
            {getTemplate(tab)}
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

        {/* Results breakdown */}
        {results && results.errors?.length > 0 && (
          <View style={styles.errorsBox}>
            <Text style={styles.errorsTitle}>
              Row Errors:
            </Text>
            {results.errors.map((err: string, i: number) => (
              <Text key={i} style={styles.errorRow}>
                • {err}
              </Text>
            ))}
          </View>
        )}

        {/* Class ID for students */}
        {tab === "students" && (
          <AppInput
            label="Class ID *"
            placeholder="Paste the target class ID"
            value={classRoomId}
            onChangeText={setClassRoomId}
          />
        )}

        {/* File picker */}
        <TouchableOpacity
          style={styles.filePicker}
          onPress={pickFile}
        >
          {file ? (
            <>
              <Text style={styles.fileIcon}>📄</Text>
              <Text style={styles.fileName}>{file.name}</Text>
              <Text style={styles.fileSize}>
                {file.size
                  ? `${(file.size / 1024).toFixed(1)} KB`
                  : ""}
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.fileIcon}>📁</Text>
              <Text style={styles.filePickerText}>
                Tap to select CSV or Excel file
              </Text>
              <Text style={styles.filePickerHint}>
                .csv, .xlsx supported
              </Text>
            </>
          )}
        </TouchableOpacity>

        <AppButton
          title={`Upload ${tab === "students"
            ? "Students" : "Teachers"}`}
          onPress={handleUpload}
          loading={loading}
          disabled={!file}
        />

        {/* Note */}
        <View style={styles.noteBox}>
          <Text style={styles.noteText}>
            📌 All uploads go through the maker-checker
            approval process. Records will only be created
            after a checker approves them.
          </Text>
        </View>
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
  content: { padding: 20, paddingBottom: 60 },
  templateBox: {
    backgroundColor: "#2c3e50", borderRadius: 12,
    padding: 16, marginBottom: 20,
  },
  templateTitle: {
    fontSize: 13, fontWeight: "700",
    color: "#ecf0f1", marginBottom: 8,
  },
  templateText: {
    fontSize: 11, color: "#95a5a6",
    fontFamily: Platform.OS === "ios"
      ? "Courier" : "monospace",
    lineHeight: 18,
  },
  successBox: {
    backgroundColor: "#eafaf1", borderRadius: 12,
    padding: 16, marginBottom: 12,
    borderLeftWidth: 4, borderLeftColor: "#27ae60",
  },
  successText: { color: "#1e8449", fontSize: 14 },
  errorBox: {
    backgroundColor: "#fdecea", borderRadius: 12,
    padding: 16, marginBottom: 12,
    borderLeftWidth: 4, borderLeftColor: "#e74c3c",
  },
  errorText: { color: "#c0392b", fontSize: 14 },
  errorsBox: {
    backgroundColor: "#fef9e7", borderRadius: 12,
    padding: 16, marginBottom: 12,
  },
  errorsTitle: {
    fontSize: 14, fontWeight: "700",
    color: "#e67e22", marginBottom: 8,
  },
  errorRow: {
    fontSize: 12, color: "#e67e22",
    marginBottom: 4, lineHeight: 18,
  },
  filePicker: {
    backgroundColor: "#fff", borderRadius: 12,
    padding: 24, alignItems: "center",
    marginBottom: 16, elevation: 2,
    borderWidth: 2, borderColor: "#ddd",
    borderStyle: "dashed",
  },
  fileIcon: { fontSize: 36, marginBottom: 8 },
  filePickerText: {
    fontSize: 15, color: "#2c3e50",
    fontWeight: "600", marginBottom: 4,
  },
  filePickerHint: { fontSize: 12, color: "#7f8c8d" },
  fileName: {
    fontSize: 14, color: "#2980b9",
    fontWeight: "700", marginBottom: 4,
  },
  fileSize: { fontSize: 12, color: "#7f8c8d" },
  noteBox: {
    backgroundColor: "#ebf5fb", borderRadius: 10,
    padding: 14, marginTop: 16,
  },
  noteText: {
    fontSize: 12, color: "#2980b9", lineHeight: 20,
  },
});