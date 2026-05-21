import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, FlatList,
  RefreshControl, TouchableOpacity, Alert
} from "react-native";
import { getTeachers, submitRemoveTeacher } from "../../api/admin";
import { useAuth } from "../../context/AuthContext";

export default function TeacherListScreen({ navigation }: any) {
  const { user } = useAuth();
  const [teachers, setTeachers]     = useState<any[]>([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const canModify = user?.role === "SCHOOL_ADMIN" ||
                    user?.role === "SCHOOL_ADMIN_MAKER";

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await getTeachers();
      setTeachers(data);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to load");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleRemove = (teacher: any) => {
    Alert.alert(
      "Remove Teacher",
      `Submit removal of ${teacher.firstName} ${teacher.lastName} for approval?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Submit",
          style: "destructive",
          onPress: async () => {
            try {
              await submitRemoveTeacher(teacher.id);
              Alert.alert("Submitted",
                "Removal sent for checker approval");
              load();
            } catch (e: any) {
              Alert.alert("Error", e.message);
            }
          }
        }
      ]
    );
  };

  const renderTeacher = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {item.firstName?.charAt(0)}{item.lastName?.charAt(0)}
        </Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>
          {item.firstName} {item.lastName}
        </Text>
        <Text style={styles.detail}>{item.email}</Text>
        <Text style={styles.detail}>
          📚 {item.subject || "No subject"}
        </Text>
        <Text style={styles.detail}>
          🏫 {item.classRoomName || "No class assigned"}
        </Text>
      </View>
      {canModify && (
        <TouchableOpacity onPress={() => handleRemove(item)}>
          <Text style={styles.removeIcon}>🗑️</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity
  onPress={() =>
    navigation.navigate("EditTeacher", {
      teacher: item
    })
  }
>
  <Text>✏️</Text>
</TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.flex}>
      <FlatList
        data={teachers}
        keyExtractor={(item) => item.id}
        renderItem={renderTeacher}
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
            <Text style={styles.emptyIcon}>👨‍🏫</Text>
            <Text style={styles.emptyText}>
              {loading ? "Loading..." : "No teachers yet"}
            </Text>
          </View>
        }
      />
      {canModify && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate("AddTeacher")}
        >
          <Text style={styles.fabText}>+ Add Teacher</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },
  list: { padding: 16, paddingBottom: 100 },
  card: {
    backgroundColor: "#fff", borderRadius: 12,
    padding: 16, marginBottom: 12,
    flexDirection: "row", alignItems: "center",
    elevation: 2,
  },
  avatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: "#8e44ad",
    justifyContent: "center", alignItems: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "#fff", fontWeight: "700", fontSize: 16,
  },
  info: { flex: 1 },
  name: {
    fontSize: 15, fontWeight: "700", color: "#2c3e50",
  },
  detail: { fontSize: 12, color: "#7f8c8d", marginTop: 3 },
  removeIcon: { fontSize: 20, padding: 8 },
  empty: { alignItems: "center", marginTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 15, color: "#7f8c8d" },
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