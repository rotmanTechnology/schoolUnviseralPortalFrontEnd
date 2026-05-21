import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Alert, RefreshControl
} from "react-native";
import {
  getPendingExcuseNotes,
  acknowledgeExcuseNote
} from "../../api/teacher";
import { getTeacherDashboard } from "../../api/dashboard";

export default function ExcuseNotesScreen() {
  const [notes, setNotes]           = useState<any[]>([]);
  const [classRoomId, setClassRoomId] = useState("");
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const dash = await getTeacherDashboard();
      const classId = dash.classRoomId ||
        dash.assignedClassId || "";
      if (!classId) return;
      setClassRoomId(classId);
      const data = await getPendingExcuseNotes(classId);
      setNotes(data);
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAcknowledge = async (
    recordId: string,
    approve: boolean
  ) => {
    try {
      await acknowledgeExcuseNote(recordId, approve);
      Alert.alert(
        approve ? "Approved ✅" : "Rejected",
        approve
          ? "Excuse note approved. Status changed to EXCUSED."
          : "Excuse note rejected."
      );
      load();
    } catch (e: any) {
      Alert.alert("Error", e.message);
    }
  };

  const renderNote = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.date}>
          📅 {item.attendanceDate}
        </Text>
        <View style={[styles.badge,
          { backgroundColor: item.status === "ABSENT"
              ? "#fdecea" : "#fef9e7" }]}>
          <Text style={[styles.badgeText,
            { color: item.status === "ABSENT"
                ? "#e74c3c" : "#e67e22" }]}>
            {item.status}
          </Text>
        </View>
      </View>

      <Text style={styles.studentId}>
        Student: {item.studentId}
      </Text>

      <View style={styles.noteBox}>
        <Text style={styles.noteLabel}>
          Parent's Note:
        </Text>
        <Text style={styles.noteText}>{item.excuseNote}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.approveBtn}
          onPress={() => handleAcknowledge(item.id, true)}
        >
          <Text style={styles.approveBtnText}>
            ✅ Approve
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.rejectBtn}
          onPress={() => handleAcknowledge(item.id, false)}
        >
          <Text style={styles.rejectBtnText}>
            ❌ Reject
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <FlatList
      data={notes}
      keyExtractor={(item) => item.id}
      renderItem={renderNote}
      style={styles.flex}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => load(true)}
          colors={["#27ae60"]}
        />
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📩</Text>
          <Text style={styles.emptyText}>
            {loading
              ? "Loading..."
              : "No pending excuse notes"}
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },
  list: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: "#fff", borderRadius: 12,
    padding: 16, marginBottom: 12, elevation: 2,
  },
  cardHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 8,
  },
  date: { fontSize: 14, fontWeight: "600", color: "#2c3e50" },
  badge: {
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: { fontSize: 11, fontWeight: "700" },
  studentId: { fontSize: 12, color: "#7f8c8d", marginBottom: 10 },
  noteBox: {
    backgroundColor: "#f8f9fa", borderRadius: 8,
    padding: 12, marginBottom: 12,
  },
  noteLabel: {
    fontSize: 12, color: "#7f8c8d",
    fontWeight: "600", marginBottom: 4,
  },
  noteText: { fontSize: 14, color: "#2c3e50", lineHeight: 20 },
  actions: { flexDirection: "row", gap: 8 },
  approveBtn: {
    flex: 1, backgroundColor: "#eafaf1",
    borderRadius: 8, padding: 10, alignItems: "center",
  },
  approveBtnText: {
    color: "#27ae60", fontWeight: "700", fontSize: 13,
  },
  rejectBtn: {
    flex: 1, backgroundColor: "#fdecea",
    borderRadius: 8, padding: 10, alignItems: "center",
  },
  rejectBtnText: {
    color: "#e74c3c", fontWeight: "700", fontSize: 13,
  },
  empty: { alignItems: "center", marginTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 15, color: "#7f8c8d" },
});