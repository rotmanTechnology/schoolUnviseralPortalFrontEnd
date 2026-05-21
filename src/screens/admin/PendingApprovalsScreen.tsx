import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, FlatList,
  RefreshControl, TouchableOpacity, Alert, TextInput
} from "react-native";
import {
  getPendingActions, approveAction, rejectAction
} from "../../api/admin";

export default function PendingApprovalsScreen() {
  const [actions, setActions]       = useState<any[]>([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectingId, setRejectingId]   = useState("");

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await getPendingActions();
      setActions(data);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to load");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleApprove = async (actionId: string) => {
    try {
      await approveAction(actionId);
      Alert.alert("Approved ✅", "Action executed successfully");
      load();
    } catch (e: any) {
      Alert.alert("Error", e.message);
    }
  };

  const handleReject = async (actionId: string) => {
    if (!rejectReason.trim()) {
      Alert.alert("Error", "Please enter a rejection reason");
      return;
    }
    try {
      await rejectAction(actionId, rejectReason);
      Alert.alert("Rejected", "Action has been rejected");
      setRejectingId("");
      setRejectReason("");
      load();
    } catch (e: any) {
      Alert.alert("Error", e.message);
    }
  };

  const getActionLabel = (type: string) => {
    const labels: any = {
      CREATE_CLASS:   "📚 Create Class",
      DELETE_CLASS:   "🗑️ Delete Class",
      CREATE_TEACHER: "👨‍🏫 Add Teacher",
      REMOVE_TEACHER: "👨‍🏫 Remove Teacher",
      CREATE_STUDENT: "👨‍🎓 Add Student",
      REMOVE_STUDENT: "👨‍🎓 Remove Student",
      TERM_PROMOTION: "🎓 Term Promotion",
    };
    return labels[type] || type;
  };

  const renderAction = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.actionType}>
          {getActionLabel(item.actionType)}
        </Text>
        <View style={styles.pendingBadge}>
          <Text style={styles.pendingText}>PENDING</Text>
        </View>
      </View>

      <Text style={styles.makerText}>
        Submitted by: {item.maker?.email || "Unknown"}
      </Text>
      <Text style={styles.dateText}>
        {new Date(item.createdAt).toLocaleDateString("en-NG")}
      </Text>

      {/* Reject reason input */}
      {rejectingId === item.id && (
        <View style={styles.rejectBox}>
          <TextInput
            style={styles.rejectInput}
            placeholder="Enter rejection reason..."
            value={rejectReason}
            onChangeText={setRejectReason}
            multiline
          />
          <View style={styles.rejectActions}>
            <TouchableOpacity
              style={styles.confirmRejectBtn}
              onPress={() => handleReject(item.id)}
            >
              <Text style={styles.confirmRejectText}>
                Confirm Reject
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => {
                setRejectingId("");
                setRejectReason("");
              }}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Action buttons */}
      {rejectingId !== item.id && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.approveBtn}
            onPress={() => handleApprove(item.id)}
          >
            <Text style={styles.approveBtnText}>✅ Approve</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.rejectBtn}
            onPress={() => setRejectingId(item.id)}
          >
            <Text style={styles.rejectBtnText}>❌ Reject</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <FlatList
      data={actions}
      keyExtractor={(item) => item.id}
      renderItem={renderAction}
      contentContainerStyle={styles.list}
      style={styles.flex}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => load(true)}
          colors={["#2980b9"]}
        />
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>✅</Text>
          <Text style={styles.emptyText}>
            {loading
              ? "Loading..."
              : "No pending approvals"}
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
  actionType: {
    fontSize: 15, fontWeight: "700", color: "#2c3e50",
  },
  pendingBadge: {
    backgroundColor: "#fef9e7", paddingHorizontal: 10,
    paddingVertical: 4, borderRadius: 20,
  },
  pendingText: {
    color: "#e67e22", fontSize: 11, fontWeight: "700",
  },
  makerText: { fontSize: 12, color: "#7f8c8d" },
  dateText: {
    fontSize: 12, color: "#bdc3c7", marginTop: 2,
    marginBottom: 12,
  },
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
  rejectBox: { marginTop: 8 },
  rejectInput: {
    borderWidth: 1, borderColor: "#ddd",
    borderRadius: 8, padding: 10,
    fontSize: 14, minHeight: 60, color: "#2c3e50",
  },
  rejectActions: {
    flexDirection: "row", gap: 8, marginTop: 8,
  },
  confirmRejectBtn: {
    flex: 1, backgroundColor: "#e74c3c",
    borderRadius: 8, padding: 10, alignItems: "center",
  },
  confirmRejectText: {
    color: "#fff", fontWeight: "700", fontSize: 13,
  },
  cancelBtn: {
    flex: 1, backgroundColor: "#ecf0f1",
    borderRadius: 8, padding: 10, alignItems: "center",
  },
  cancelText: { color: "#7f8c8d", fontWeight: "600" },
  empty: { alignItems: "center", marginTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 15, color: "#7f8c8d" },
});