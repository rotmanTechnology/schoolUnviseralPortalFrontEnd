import React, { useEffect, useState } from "react";
import {
  ScrollView, StyleSheet, RefreshControl,
  View, Text
} from "react-native";
import { getTeacherDashboard } from "../../api/dashboard";
import StatCard from "../../components/StatCard";

export default function TeacherDashboard() {
  const [data, setData]             = useState<any>(null);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]           = useState("");

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const result = await getTeacherDashboard();
      setData(result);
      setError("");
    } catch (e: any) {
      setError(e.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => load(true)}
          colors={["#27ae60"]}
        />
      }
    >
      {loading && !data ? (
        <Text style={styles.loadingText}>
          Loading dashboard...
        </Text>
      ) : error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.retryText}
            onPress={() => load()}>
            Tap to retry
          </Text>
        </View>
      ) : data ? (
        <>
          <Text style={styles.sectionTitle}>My Class</Text>
          <StatCard
            title="Total Students"
            value={data.totalStudentsInClass}
            color="#27ae60" icon="👨‍🎓"
          />
          <Text style={styles.sectionTitle}>
            Today's Attendance
          </Text>
          <StatCard
            title="Status"
            value={data.attendanceMarkedToday
              ? "Marked ✓" : "Not Marked"}
            subtitle={data.attendanceMarkedToday
              ? `Present: ${data.presentToday} | ` +
                `Absent: ${data.absentToday} | ` +
                `Late: ${data.lateToday}`
              : "Please mark attendance today"}
            color={data.attendanceMarkedToday
              ? "#27ae60" : "#e74c3c"}
            icon="📋"
          />
          <Text style={styles.sectionTitle}>
            Excuse Notes
          </Text>
          <StatCard
            title="Pending Excuse Notes"
            value={data.pendingExcuseNotes}
            subtitle={data.pendingExcuseNotes > 0
              ? "Requires attention"
              : "All clear"}
            color={data.pendingExcuseNotes > 0
              ? "#e67e22" : "#27ae60"}
            icon="📩"
          />
          <Text style={styles.sectionTitle}>Results</Text>
          <StatCard
            title="Subjects With Results"
            value={data.subjectsWithResultsEntered}
            subtitle="Entered this term"
            color="#8e44ad" icon="📊"
          />
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#f0f4f8" },
  content: { padding: 20, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 14, fontWeight: "700", color: "#7f8c8d",
    marginBottom: 10, marginTop: 16,
    textTransform: "uppercase", letterSpacing: 0.8,
  },
  loadingText: {
    textAlign: "center", color: "#7f8c8d",
    marginTop: 40, fontSize: 15,
  },
  errorBox: {
    backgroundColor: "#fdecea", borderRadius: 12,
    padding: 20, alignItems: "center", marginTop: 20,
  },
  errorText: {
    color: "#e74c3c", fontSize: 14,
    textAlign: "center", marginBottom: 8,
  },
  retryText: {
    color: "#27ae60", fontSize: 14, fontWeight: "600",
  },
});