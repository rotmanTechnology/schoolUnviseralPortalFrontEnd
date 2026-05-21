import React, { useEffect, useState } from "react";
import {
  View, ScrollView, StyleSheet,
  RefreshControl, Text
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { getSuperAdminDashboard } from "../../api/dashboard";
import StatCard from "../../components/StatCard";
import ScreenHeader from "../../components/ScreenHeader";

export default function SuperAdminDashboard() {
  const { logout } = useAuth();
  const [data, setData]           = useState<any>(null);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]         = useState("");

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const result = await getSuperAdminDashboard();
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
    <View style={styles.flex}>
      <ScreenHeader
        title="Super Admin"
        subtitle="Platform Overview"
        onLogout={logout}
      />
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
              Platform Summary
            </Text>
            <StatCard
              title="Total Schools"
              value={data.totalSchools}
              subtitle={`${data.activeSchools} active`}
              color="#2980b9"
              icon="🏫"
            />
            <StatCard
              title="Total Students"
              value={data.totalStudents}
              subtitle="Across all schools"
              color="#27ae60"
              icon="👨‍🎓"
            />
            <StatCard
              title="Total Teachers"
              value={data.totalTeachers}
              subtitle="Active teachers"
              color="#8e44ad"
              icon="👨‍🏫"
            />
            <StatCard
              title="New Schools This Month"
              value={data.newSchoolsThisMonth}
              color="#e67e22"
              icon="🆕"
            />
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 16, fontWeight: "700",
    color: "#2c3e50", marginBottom: 16,
    marginTop: 8,
  },
  loadingText: {
    textAlign: "center", color: "#7f8c8d",
    marginTop: 40, fontSize: 15,
  },
  errorBox: {
    backgroundColor: "#fdecea",
    borderRadius: 12, padding: 20,
    alignItems: "center", marginTop: 20,
  },
  errorText: {
    color: "#e74c3c", fontSize: 14,
    textAlign: "center", marginBottom: 8,
  },
  retryText: {
    color: "#2980b9", fontSize: 14,
    fontWeight: "600",
  },
});