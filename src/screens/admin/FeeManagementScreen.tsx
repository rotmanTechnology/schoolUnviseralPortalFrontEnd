import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, RefreshControl
} from "react-native";
import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";
import {
  setGradeFee, getUnpaidFees, recordPayment
} from "../../api/admin";

export default function FeeManagementScreen() {
  const [tab, setTab]               = useState<"set"|"unpaid">("set");
  const [unpaid, setUnpaid]         = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading]       = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg]     = useState("");

  // Set fee form
  const [grade, setGrade]           = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [term, setTerm]             = useState("");
  const [amount, setAmount]         = useState("");
  const [deadline, setDeadline]     = useState("");
  const [description, setDescription] = useState("");

  const loadUnpaid = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const data = await getUnpaidFees();
      setUnpaid(data);
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (tab === "unpaid") loadUnpaid();
  }, [tab]);

  const handleSetFee = async () => {
    if (!grade || !academicYear || !term ||
        !amount || !deadline) {
      setErrorMsg("All fields except description are required");
      return;
    }
    setLoading(true);
    setSuccessMsg("");
    setErrorMsg("");
    try {
      await setGradeFee({
        grade, academicYear, term,
        amount: parseFloat(amount),
        deadline, description
      });
      setSuccessMsg(
        `✅ Fee set for ${grade} — ₦${amount}\n` +
        `Deadline: ${deadline}`
      );
      setGrade(""); setAcademicYear(""); setTerm("");
      setAmount(""); setDeadline(""); setDescription("");
    } catch (e: any) {
      setErrorMsg(e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.flex}>
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === "set" && styles.activeTab]}
          onPress={() => setTab("set")}
        >
          <Text style={[styles.tabText,
            tab === "set" && styles.activeTabText]}>
            💰 Set Fee
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab,
            tab === "unpaid" && styles.activeTab]}
          onPress={() => setTab("unpaid")}
        >
          <Text style={[styles.tabText,
            tab === "unpaid" && styles.activeTabText]}>
            ⚠️ Unpaid
          </Text>
        </TouchableOpacity>
      </View>

      {tab === "set" ? (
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
            Set Fee by Grade
          </Text>
          <AppInput label="Grade"
            placeholder="e.g. JSS1, Primary 3"
            value={grade} onChangeText={setGrade} />
          <AppInput label="Academic Year"
            placeholder="e.g. 2025/2026"
            value={academicYear}
            onChangeText={setAcademicYear} />
          <AppInput label="Term"
            placeholder="FIRST, SECOND or THIRD"
            value={term} onChangeText={setTerm} />
          <AppInput label="Amount (₦)"
            placeholder="e.g. 150000"
            value={amount} onChangeText={setAmount}
            keyboardType="numeric" />
          <AppInput label="Payment Deadline"
            placeholder="YYYY-MM-DD"
            value={deadline} onChangeText={setDeadline} />
          <AppInput label="Description (optional)"
            placeholder="e.g. First term 2025/2026 fees"
            value={description}
            onChangeText={setDescription} />
          <AppButton
            title="Set Fee"
            onPress={handleSetFee}
            loading={loading}
          />
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadUnpaid(true)}
              colors={["#2980b9"]}
            />
          }
        >
          {unpaid.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>✅</Text>
              <Text style={styles.emptyText}>
                No unpaid fees
              </Text>
            </View>
          ) : (
            unpaid.map((item: any) => (
              <View key={item.id} style={styles.feeCard}>
                <Text style={styles.feeStudent}>
                  Student ID: {item.studentId}
                </Text>
                <Text style={styles.feeAmount}>
                  Paid: ₦{item.amountPaid} /
                  ₦{item.totalAmount}
                </Text>
                <View style={[styles.statusBadge,
                  { backgroundColor: item.status === "UNPAID"
                      ? "#fdecea" : "#fef9e7" }]}>
                  <Text style={[styles.statusText,
                    { color: item.status === "UNPAID"
                        ? "#e74c3c" : "#e67e22" }]}>
                    {item.status}
                  </Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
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
  content: { padding: 20, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 18, fontWeight: "700",
    color: "#2c3e50", marginBottom: 20,
  },
  successBox: {
    backgroundColor: "#eafaf1", borderRadius: 12,
    padding: 16, marginBottom: 16,
    borderLeftWidth: 4, borderLeftColor: "#27ae60",
  },
  successText: { color: "#1e8449", fontSize: 14 },
  errorBox: {
    backgroundColor: "#fdecea", borderRadius: 12,
    padding: 16, marginBottom: 16,
    borderLeftWidth: 4, borderLeftColor: "#e74c3c",
  },
  errorText: { color: "#c0392b", fontSize: 14 },
  empty: { alignItems: "center", marginTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 15, color: "#7f8c8d" },
  feeCard: {
    backgroundColor: "#fff", borderRadius: 12,
    padding: 16, marginBottom: 12, elevation: 2,
  },
  feeStudent: {
    fontSize: 13, color: "#7f8c8d", marginBottom: 6,
  },
  feeAmount: {
    fontSize: 15, fontWeight: "700",
    color: "#2c3e50", marginBottom: 8,
  },
  statusBadge: {
    alignSelf: "flex-start", paddingHorizontal: 10,
    paddingVertical: 4, borderRadius: 20,
  },
  statusText: { fontSize: 12, fontWeight: "700" },
});
