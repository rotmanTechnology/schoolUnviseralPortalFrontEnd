import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, RefreshControl,
  TextInput
} from "react-native";
import { getMyChildren } from "../../api/parent";
import {
  getChildAttendance, submitExcuseNote
} from "../../api/parent";

export default function ChildAttendanceScreen() {
  const [children, setChildren]     = useState<any[]>([]);
  const [selected, setSelected]     = useState<any>(null);
  const [report, setReport]         = useState<any>(null);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [excuseDate, setExcuseDate] = useState("");
  const [excuseNote, setExcuseNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showExcuse, setShowExcuse] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getMyChildren();
      setChildren(data);
      if (data.length > 0) {
        setSelected(data[0]);
        await loadReport(data[0].studentId);
      }
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  const loadReport = async (studentId: string) => {
    try {
      const data = await getChildAttendance(studentId);
      setReport(data);
    } catch (e: any) {
      console.error("Report error:", e.message);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSubmitExcuse = async () => {
    if (!excuseDate || !excuseNote) {
      Alert.alert("Error", "Date and note are required");
      return;
    }
    setSubmitting(true);
    try {
      await submitExcuseNote(
        selected.studentId, excuseDate, excuseNote
      );
      Alert.alert(
        "Submitted ✅",
        "Your excuse note has been sent to the teacher."
      );
      setExcuseDate("");
      setExcuseNote("");
      setShowExcuse(false);
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const statusColor = (status: string) => {
    if (status === "PRESENT" || status === "EXCUSED")
      return "#27ae60";
    if (status === "ABSENT") return "#e74c3c";
    return "#e67e22";
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={load}
          colors={["#8e44ad"]}
        />
      }
    >
      {/* Child selector if multiple children */}
      {children.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.childSelector}
        >
          {children.map((child: any) => (
            <TouchableOpacity
              key={child.studentId}
              style={[
                styles.childBtn,
                selected?.studentId === child.studentId
                  && styles.childBtnActive
              ]}
              onPress={async () => {
                setSelected(child);
                await loadReport(child.studentId);
              }}
            >
              <Text style={[
                styles.childBtnText,
                selected?.studentId === child.studentId
                  && styles.childBtnTextActive
              ]}>
                {child.studentName}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {report && (
        <>
          {/* Summary */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryName}>
              {report.studentName}
            </Text>
            <Text style={styles.summaryClass}>
              {report.classRoomName}
            </Text>
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={[styles.statValue,
                  { color: "#27ae60" }]}>
                  {report.attendancePercentage}%
                </Text>
                <Text style={styles.statLabel}>
                  Attendance
                </Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>
                  {report.presentDays}
                </Text>
                <Text style={styles.statLabel}>Present</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statValue,
                  { color: "#e74c3c" }]}>
                  {report.absentDays}
                </Text>
                <Text style={styles.statLabel}>Absent</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statValue,
                  { color: "#e67e22" }]}>
                  {report.lateDays}
                </Text>
                <Text style={styles.statLabel}>Late</Text>
              </View>
            </View>
          </View>

          {/* Submit excuse note */}
          <TouchableOpacity
            style={styles.excuseToggle}
            onPress={() => setShowExcuse(!showExcuse)}
          >
            <Text style={styles.excuseToggleText}>
              📝 {showExcuse
                ? "Hide Excuse Form"
                : "Submit Excuse Note"}
            </Text>
          </TouchableOpacity>

          {showExcuse && (
            <View style={styles.excuseForm}>
              <Text style={styles.excuseLabel}>
                Date of absence (YYYY-MM-DD)
              </Text>
              <TextInput
                style={styles.excuseInput}
                placeholder="e.g. 2026-05-01"
                value={excuseDate}
                onChangeText={setExcuseDate}
                placeholderTextColor="#999"
              />
              <Text style={styles.excuseLabel}>
                Reason for absence
              </Text>
              <TextInput
                style={[styles.excuseInput, { height: 80 }]}
                placeholder="Explain the reason..."
                value={excuseNote}
                onChangeText={setExcuseNote}
                multiline
                placeholderTextColor="#999"
              />
              <TouchableOpacity
                style={[styles.submitBtn,
                  submitting && { opacity: 0.5 }]}
                onPress={handleSubmitExcuse}
                disabled={submitting}
              >
                <Text style={styles.submitBtnText}>
                  {submitting ? "Submitting..." : "Submit"}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Attendance records */}
          <Text style={styles.sectionTitle}>
            Recent Records
          </Text>
          {report.records?.slice(0, 20).map(
            (rec: any, i: number) => (
              <View key={i} style={styles.record}>
                <Text style={styles.recordDate}>
                  {rec.date}
                </Text>
                <View style={[styles.statusBadge,
                  { backgroundColor:
                    statusColor(rec.status) + "20" }]}>
                  <Text style={[styles.statusText,
                    { color: statusColor(rec.status) }]}>
                    {rec.status}
                  </Text>
                </View>
                {rec.excuseNote && (
                  <Text style={styles.excuseNoteText}>
                    📝 {rec.excuseNote}
                  </Text>
                )}
              </View>
            )
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },
  center: {
    flex: 1, justifyContent: "center", alignItems: "center",
  },
  content: { padding: 16, paddingBottom: 40 },
  loadingText: { color: "#7f8c8d", fontSize: 15 },
  childSelector: {
    marginBottom: 16, maxHeight: 44,
  },
  childBtn: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20, marginRight: 8,
    backgroundColor: "#fff", borderWidth: 2,
    borderColor: "#ddd",
  },
  childBtnActive: { borderColor: "#8e44ad" },
  childBtnText: { fontSize: 13, color: "#7f8c8d", fontWeight: "600" },
  childBtnTextActive: { color: "#8e44ad" },
  summaryCard: {
    backgroundColor: "#fff", borderRadius: 16,
    padding: 20, marginBottom: 16, elevation: 2,
  },
  summaryName: {
    fontSize: 18, fontWeight: "700", color: "#2c3e50",
    marginBottom: 4,
  },
  summaryClass: { fontSize: 13, color: "#7f8c8d", marginBottom: 16 },
  statsRow: { flexDirection: "row" },
  statBox: { flex: 1, alignItems: "center" },
  statValue: {
    fontSize: 20, fontWeight: "800",
    color: "#2c3e50", marginBottom: 4,
  },
  statLabel: { fontSize: 11, color: "#95a5a6" },
  excuseToggle: {
    backgroundColor: "#f5eef8", borderRadius: 10,
    padding: 12, alignItems: "center", marginBottom: 12,
  },
  excuseToggleText: {
    color: "#8e44ad", fontWeight: "600", fontSize: 14,
  },
  excuseForm: {
    backgroundColor: "#fff", borderRadius: 12,
    padding: 16, marginBottom: 16, elevation: 2,
  },
  excuseLabel: {
    fontSize: 13, fontWeight: "600", color: "#2c3e50",
    marginBottom: 6, marginTop: 8,
  },
  excuseInput: {
    borderWidth: 1.5, borderColor: "#ddd",
    borderRadius: 8, padding: 10,
    fontSize: 14, color: "#2c3e50",
  },
  submitBtn: {
    backgroundColor: "#8e44ad", borderRadius: 8,
    padding: 12, alignItems: "center", marginTop: 12,
  },
  submitBtnText: {
    color: "#fff", fontWeight: "700", fontSize: 14,
  },
  sectionTitle: {
    fontSize: 14, fontWeight: "700", color: "#7f8c8d",
    marginBottom: 10, marginTop: 8,
    textTransform: "uppercase", letterSpacing: 0.8,
  },
  record: {
    backgroundColor: "#fff", borderRadius: 10,
    padding: 12, marginBottom: 8,
    flexDirection: "row", alignItems: "center",
    elevation: 1, flexWrap: "wrap",
  },
  recordDate: {
    fontSize: 13, color: "#2c3e50",
    fontWeight: "600", flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: { fontSize: 11, fontWeight: "700" },
  excuseNoteText: {
    fontSize: 12, color: "#7f8c8d",
    marginTop: 4, width: "100%",
  },
});