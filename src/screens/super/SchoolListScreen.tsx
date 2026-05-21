// src/screens/super/SchoolListScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, RefreshControl, Alert
} from "react-native";
import { getAllSchools, toggleSchoolStatus } from "../../api/superAdmin";

export default function SchoolListScreen({
  navigation
}: any) {
  const [schools, setSchools]       = useState<any[]>([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await getAllSchools();
      setSchools(data);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to load schools");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleToggle = async (school: any) => {
    Alert.alert(
      school.active ? "Deactivate School" : "Activate School",
      `Are you sure you want to ${school.active ? "deactivate" : "activate"} ${school.name}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: async () => {
            try {
              await toggleSchoolStatus(school.id);
              load();
            } catch (e: any) {
              Alert.alert("Error", e.message);
            }
          }
        }
      ]
    );
  };

  const renderSchool = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.schoolIcon}>
          <Text style={styles.schoolIconText}>🏫</Text>
        </View>
        <View style={styles.schoolInfo}>
          <Text style={styles.schoolName}>{item.name}</Text>
          <Text style={styles.schoolDetail}>
            {item.lga}, {item.state}
          </Text>
          <Text style={styles.schoolDetail}>{item.email}</Text>
        </View>
        <View style={[
          styles.statusBadge,
          { backgroundColor: item.active
              ? "#eafaf1" : "#fdecea" }
        ]}>
          <Text style={[
            styles.statusText,
            { color: item.active ? "#27ae60" : "#e74c3c" }
          ]}>
            {item.active ? "Active" : "Inactive"}
          </Text>
        </View>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => navigation.navigate("CreateSchool", {
            schoolId: item.id
          })}
        >
          <Text style={styles.actionBtnText}>
            👤 Manage Admins
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.actionBtn,
            { backgroundColor: item.active
                ? "#fdecea" : "#eafaf1" }
          ]}
          onPress={() => handleToggle(item)}
        >
          <Text style={[
            styles.actionBtnText,
            { color: item.active ? "#e74c3c" : "#27ae60" }
          ]}>
            {item.active ? "⛔ Deactivate" : "✅ Activate"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.flex}>
      <FlatList
        data={schools}
        keyExtractor={(item) => item.id}
        renderItem={renderSchool}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            colors={["#2980b9"]}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🏫</Text>
            <Text style={styles.emptyText}>
              {loading
                ? "Loading schools..."
                : "No schools registered yet"}
            </Text>
          </View>
        }
      />

      {/* FAB — Add School */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CreateSchool")}
      >
        <Text style={styles.fabText}>+ Add School</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },
  list: { padding: 16, paddingBottom: 100 },
  card: {
    backgroundColor: "#fff", borderRadius: 14,
    padding: 16, marginBottom: 14, elevation: 2,
  },
  cardHeader: {
    flexDirection: "row", alignItems: "flex-start",
    marginBottom: 12,
  },
  schoolIcon: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: "#ebf5fb",
    justifyContent: "center", alignItems: "center",
    marginRight: 12,
  },
  schoolIconText: { fontSize: 22 },
  schoolInfo: { flex: 1 },
  schoolName: {
    fontSize: 15, fontWeight: "700", color: "#2c3e50",
    marginBottom: 3,
  },
  schoolDetail: {
    fontSize: 12, color: "#7f8c8d", marginBottom: 2,
  },
  statusBadge: {
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: { fontSize: 12, fontWeight: "600" },
  cardActions: {
    flexDirection: "row", gap: 8,
  },
  actionBtn: {
    flex: 1, backgroundColor: "#ebf5fb",
    borderRadius: 8, paddingVertical: 8,
    alignItems: "center",
  },
  actionBtnText: {
    fontSize: 12, fontWeight: "600", color: "#2980b9",
  },
  empty: {
    alignItems: "center", marginTop: 80,
  },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: {
    fontSize: 15, color: "#7f8c8d", textAlign: "center",
  },
  fab: {
    position: "absolute", bottom: 24, right: 20,
    backgroundColor: "#2980b9", borderRadius: 28,
    paddingVertical: 14, paddingHorizontal: 24,
    elevation: 4,
  },
  fabText: {
    color: "#fff", fontWeight: "700", fontSize: 15,
  },
});