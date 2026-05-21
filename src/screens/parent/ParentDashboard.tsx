import React, { useEffect, useState } from "react";
import {
  View, ScrollView, StyleSheet,
  RefreshControl, Text, TouchableOpacity
} from "react-native";
import { getParentDashboard } from "../../api/dashboard";

export default function ParentDashboard({ navigation }: any) {
  const [data, setData]             = useState<any>(null);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]           = useState("");

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const result = await getParentDashboard();
      setData(result);
      setError("");
    } catch (e: any) {
      setError(e.message || "Failed to load");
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
          colors={["#8e44ad"]}
        />
      }
    >
      {loading && !data ? (
        <Text style={styles.loadingText}>
          Loading your children...
        </Text>
      ) : error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.retryText}
            onPress={() => load()}>
            Tap to retry
          </Text>
        </View>
      ) : data?.children?.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyIcon}>👨‍👩‍👧</Text>
          <Text style={styles.emptyTitle}>
            No children linked
          </Text>
          <Text style={styles.emptyText}>
            Go to Link Child in the menu to add your child.
          </Text>
          <TouchableOpacity
            style={styles.linkBtn}
            onPress={() => navigation.navigate("LinkChild")}
          >
            <Text style={styles.linkBtnText}>
              🔗 Link a Child
            </Text>
          </TouchableOpacity>
        </View>
      ) : data ? (
        <>
          <Text style={styles.sectionTitle}>
            Your Children
          </Text>
          {data.children.map((child: any) => (
            <View key={child.studentId}
                  style={styles.childCard}>
              <View style={styles.childHeader}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {child.studentName.charAt(0)}
                  </Text>
                </View>
                <View style={styles.childInfo}>
                  <Text style={styles.childName}>
                    {child.studentName}
                  </Text>
                  <Text style={styles.childClass}>
                    {child.className}
                  </Text>
                  <Text style={styles.passportId}>
                    ID: {child.passportId}
                  </Text>
                </View>
              </View>

              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>
                    {child.attendancePercentage}%
                  </Text>
                  <Text style={styles.statLabel}>
                    Attendance
                  </Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                  <Text style={[styles.statValue,
                    { color: child.latestTermAverage >= 50
                        ? "#27ae60" : "#e74c3c" }]}>
                    {child.latestTermAverage !== null
                      ? `${child.latestTermAverage}%`
                      : "N/A"}
                  </Text>
                  <Text style={styles.statLabel}>
                    Last Average
                  </Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                  <Text style={[styles.statValue,
                    { color: child.unpaidFeesCount > 0
                        ? "#e74c3c" : "#27ae60" }]}>
                    {child.unpaidFeesCount > 0
                      ? `${child.unpaidFeesCount} Due`
                      : "Paid ✓"}
                  </Text>
                  <Text style={styles.statLabel}>Fees</Text>
                </View>
              </View>

              {child.nextFeeDeadline && (
                <View style={styles.deadlineBox}>
                  <Text style={styles.deadlineText}>
                    ⚠️ Fee deadline: {child.nextFeeDeadline}
                  </Text>
                </View>
              )}
            </View>
          ))}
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
    marginBottom: 12, textTransform: "uppercase",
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
    color: "#8e44ad", fontSize: 14, fontWeight: "600",
  },
  emptyBox: {
    alignItems: "center", marginTop: 60, padding: 20,
  },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: {
    fontSize: 20, fontWeight: "700",
    color: "#2c3e50", marginBottom: 10,
  },
  emptyText: {
    color: "#7f8c8d", fontSize: 14,
    textAlign: "center", lineHeight: 22, marginBottom: 20,
  },
  linkBtn: {
    backgroundColor: "#8e44ad", borderRadius: 20,
    paddingHorizontal: 20, paddingVertical: 12,
  },
  linkBtnText: {
    color: "#fff", fontWeight: "700", fontSize: 14,
  },
  childCard: {
    backgroundColor: "#fff", borderRadius: 16,
    padding: 16, marginBottom: 16, elevation: 2,
  },
  childHeader: {
    flexDirection: "row", alignItems: "center",
    marginBottom: 16,
  },
  avatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: "#8e44ad",
    justifyContent: "center", alignItems: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "#fff", fontSize: 20, fontWeight: "700",
  },
  childInfo: { flex: 1 },
  childName: {
    fontSize: 16, fontWeight: "700", color: "#2c3e50",
  },
  childClass: { fontSize: 13, color: "#7f8c8d", marginTop: 2 },
  passportId: {
    fontSize: 11, color: "#bdc3c7", marginTop: 2,
  },
  statsRow: {
    flexDirection: "row", backgroundColor: "#f8f9fa",
    borderRadius: 10, padding: 12, marginBottom: 8,
  },
  statBox: { flex: 1, alignItems: "center" },
  statDivider: {
    width: 1, backgroundColor: "#ecf0f1", marginHorizontal: 8,
  },
  statValue: {
    fontSize: 16, fontWeight: "700",
    color: "#2c3e50", marginBottom: 4,
  },
  statLabel: { fontSize: 11, color: "#95a5a6" },
  deadlineBox: {
    backgroundColor: "#fef9e7", borderRadius: 8,
    padding: 10, marginTop: 4,
  },
  deadlineText: {
    color: "#e67e22", fontSize: 12, fontWeight: "600",
  },
});