import React, { useEffect, useState } from "react";
import {
  View, ScrollView, StyleSheet,
  RefreshControl, Text
} from "react-native";
import { getSchoolDashboard } from "../../api/dashboard";
import StatCard from "../../components/StatCard";

export default function AdminDashboard() {
  const [data, setData]             = useState<any>(null);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]           = useState("");

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const result = await getSchoolDashboard();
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
          colors={["#2980b9"]}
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
          <Text style={styles.sectionTitle}>
            School Summary
          </Text>
          <StatCard
            title="Total Students"
            value={data.totalStudents}
            color="#27ae60" icon="👨‍🎓"
          />
          <StatCard
            title="Total Teachers"
            value={data.totalTeachers}
            color="#8e44ad" icon="👨‍🏫"
          />
          <StatCard
            title="Total Classes"
            value={data.totalClasses}
            color="#2980b9" icon="🏫"
          />
          <Text style={styles.sectionTitle}>
            Pending Actions
          </Text>
          <StatCard
            title="Pending Approvals"
            value={data.pendingApprovals}
            subtitle="Awaiting checker review"
            color={data.pendingApprovals > 0
              ? "#e74c3c" : "#27ae60"}
            icon="⏳"
          />
          <Text style={styles.sectionTitle}>Fees</Text>
          <StatCard
            title="Unpaid Fees"
            value={data.unpaidFeesCount}
            color="#e74c3c" icon="💰"
          />
          <StatCard
            title="Partial Payments"
            value={data.partialFeesCount}
            color="#e67e22" icon="💳"
          />
          <Text style={styles.sectionTitle}>
            Today's Attendance
          </Text>
          <StatCard
            title="Attendance Rate"
            value={`${data.todayAttendanceRate}%`}
            subtitle={data.attendanceMarkedToday
              ? "Marked today" : "Not marked yet"}
            color={data.attendanceMarkedToday
              ? "#27ae60" : "#e67e22"}
            icon="📋"
          />
          <Text style={styles.sectionTitle}>Results</Text>
          <StatCard
            title="Published Results"
            value={data.publishedResultsThisTerm}
            color="#27ae60" icon="📊"
          />
          <StatCard
            title="Pending Results"
            value={data.totalResultsPending}
            color="#e67e22" icon="📝"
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
    fontSize: 14, fontWeight: "700",
    color: "#7f8c8d", marginBottom: 10,
    marginTop: 16, textTransform: "uppercase",
    letterSpacing: 0.8,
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
    color: "#2980b9", fontSize: 14, fontWeight: "600",
  },
});