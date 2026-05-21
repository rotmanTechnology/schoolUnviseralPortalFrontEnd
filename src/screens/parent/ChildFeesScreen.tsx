import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, RefreshControl
} from "react-native";
import { getMyChildren, getChildFees } from "../../api/parent";

export default function ChildFeesScreen() {
  const [children, setChildren]   = useState<any[]>([]);
  const [selected, setSelected]   = useState<any>(null);
  const [fees, setFees]           = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await getMyChildren();
      setChildren(data);
      if (data.length > 0) {
        setSelected(data[0]);
        const feeData = await getChildFees(data[0].studentId);
        setFees(feeData);
      }
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadFees = async (studentId: string) => {
    try {
      const feeData = await getChildFees(studentId);
      setFees(feeData);
    } catch (e: any) {
      Alert.alert("Error", e.message);
    }
  };

  useEffect(() => { load(); }, []);

  const statusColor = (status: string) => {
    if (status === "PAID") return "#27ae60";
    if (status === "PARTIAL") return "#e67e22";
    return "#e74c3c";
  };

  const totalOwed = fees.reduce((sum, f) => {
    return sum + (f.totalAmount - f.amountPaid);
  }, 0);

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => load(true)}
          colors={["#8e44ad"]}
        />
      }
    >
      {/* Child selector */}
      {children.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.childSelector}
        >
          {children.map((child: any) => (
            <TouchableOpacity
              key={child.studentId}
              style={[styles.childBtn,
                selected?.studentId === child.studentId
                  && styles.childBtnActive]}
              onPress={async () => {
                setSelected(child);
                await loadFees(child.studentId);
              }}
            >
              <Text style={[styles.childBtnText,
                selected?.studentId === child.studentId
                  && styles.childBtnTextActive]}>
                {child.studentName}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Total owed summary */}
      {totalOwed > 0 && (
        <View style={styles.owedCard}>
          <Text style={styles.owedLabel}>
            Total Outstanding Balance
          </Text>
          <Text style={styles.owedAmount}>
            ₦{totalOwed.toLocaleString()}
          </Text>
          <Text style={styles.owedNote}>
            Please visit the school to make payment.
          </Text>
        </View>
      )}

      {fees.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>✅</Text>
          <Text style={styles.emptyText}>
            {loading ? "Loading..." : "No fee records found"}
          </Text>
        </View>
      ) : (
        fees.map((fee: any) => {
          const balance = fee.totalAmount - fee.amountPaid;
          const pct = Math.round(
            (fee.amountPaid / fee.totalAmount) * 100
          );
          return (
            <View key={fee.id} style={styles.feeCard}>
              <View style={styles.feeHeader}>
                <Text style={styles.feeTitle}>
                  School Fees
                </Text>
                <View style={[styles.statusBadge,
                  { backgroundColor:
                    statusColor(fee.status) + "20" }]}>
                  <Text style={[styles.statusText,
                    { color: statusColor(fee.status) }]}>
                    {fee.status}
                  </Text>
                </View>
              </View>

              {/* Progress bar */}
              <View style={styles.progressBg}>
                <View style={[styles.progressFill,
                  {
                    width: `${pct}%` as any,
                    backgroundColor: statusColor(fee.status),
                  }
                ]} />
              </View>
              <Text style={styles.progressText}>
                {pct}% paid
              </Text>

              <View style={styles.amountRow}>
                <View>
                  <Text style={styles.amountLabel}>Paid</Text>
                  <Text style={[styles.amountValue,
                    { color: "#27ae60" }]}>
                    ₦{fee.amountPaid.toLocaleString()}
                  </Text>
                </View>
                <View>
                  <Text style={styles.amountLabel}>Total</Text>
                  <Text style={styles.amountValue}>
                    ₦{fee.totalAmount.toLocaleString()}
                  </Text>
                </View>
                <View>
                  <Text style={styles.amountLabel}>Balance</Text>
                  <Text style={[styles.amountValue,
                    { color: balance > 0
                        ? "#e74c3c" : "#27ae60" }]}>
                    ₦{balance.toLocaleString()}
                  </Text>
                </View>
              </View>

              {fee.lastPaymentDate && (
                <Text style={styles.lastPayment}>
                  Last payment:{" "}
                  {new Date(fee.lastPaymentDate)
                    .toLocaleDateString("en-NG")}
                </Text>
              )}
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },
  content: { padding: 16, paddingBottom: 40 },
  childSelector: { marginBottom: 16, maxHeight: 44 },
  childBtn: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20, marginRight: 8,
    backgroundColor: "#fff", borderWidth: 2,
    borderColor: "#ddd",
  },
  childBtnActive: { borderColor: "#8e44ad" },
  childBtnText: {
    fontSize: 13, color: "#7f8c8d", fontWeight: "600",
  },
  childBtnTextActive: { color: "#8e44ad" },
  owedCard: {
    backgroundColor: "#fdecea", borderRadius: 16,
    padding: 20, alignItems: "center", marginBottom: 16,
    borderLeftWidth: 4, borderLeftColor: "#e74c3c",
  },
  owedLabel: {
    fontSize: 13, color: "#c0392b", marginBottom: 8,
  },
  owedAmount: {
    fontSize: 32, fontWeight: "800",
    color: "#e74c3c", marginBottom: 8,
  },
  owedNote: { fontSize: 12, color: "#c0392b" },
  empty: { alignItems: "center", marginTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 15, color: "#7f8c8d" },
  feeCard: {
    backgroundColor: "#fff", borderRadius: 16,
    padding: 16, marginBottom: 14, elevation: 2,
  },
  feeHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 14,
  },
  feeTitle: {
    fontSize: 16, fontWeight: "700", color: "#2c3e50",
  },
  statusBadge: {
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: { fontSize: 12, fontWeight: "700" },
  progressBg: {
    height: 8, backgroundColor: "#ecf0f1",
    borderRadius: 4, marginBottom: 4,
  },
  progressFill: { height: 8, borderRadius: 4 },
  progressText: {
    fontSize: 12, color: "#7f8c8d",
    marginBottom: 14, textAlign: "right",
  },
  amountRow: {
    flexDirection: "row", justifyContent: "space-between",
  },
  amountLabel: { fontSize: 12, color: "#7f8c8d", marginBottom: 4 },
  amountValue: {
    fontSize: 16, fontWeight: "700", color: "#2c3e50",
  },
  lastPayment: {
    fontSize: 11, color: "#bdc3c7", marginTop: 10,
    textAlign: "right",
  },
});