import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from "react-native";

import { getStudents, submitRemoveStudent } from "../../api/admin";
import { useAuth } from "../../context/AuthContext";

export default function StudentListScreen({ navigation }: any) {
  const { user } = useAuth();

  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const canModify =
    user?.role === "SCHOOL_ADMIN" ||
    user?.role === "SCHOOL_ADMIN_MAKER";

  const load = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data = await getStudents();
      setStudents(data || []);
    } catch (e: any) {
      Alert.alert("Error", e?.message || "Failed to load students");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRemove = (student: any) => {
    Alert.alert(
      "Remove Student",
      `Submit removal of ${student.firstName} ${student.lastName} for approval?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Submit",
          style: "destructive",
          onPress: async () => {
            try {
              await submitRemoveStudent(student.id);

              Alert.alert(
                "Submitted",
                "Removal sent for checker approval"
              );

              load();
            } catch (e: any) {
              Alert.alert(
                "Error",
                e?.message || "Failed to remove student"
              );
            }
          },
        },
      ]
    );
  };

  const renderStudent = ({ item }: any) => {
    return (
      <View style={styles.card}>
        {/* Avatar */}
        <View
          style={[
            styles.avatar,
            {
              backgroundColor:
                item.gender === "MALE"
                  ? "#2980b9"
                  : "#e91e63",
            },
          ]}
        >
          <Text style={styles.avatarText}>
            {item.firstName?.charAt(0)}
          </Text>
        </View>

        {/* Student Info */}
        <View style={styles.info}>
          <Text style={styles.name}>
            {item.firstName} {item.lastName}
          </Text>

          <Text style={styles.detail}>
            🎫 {item.studentPassportId || "No ID"}
          </Text>

          <Text style={styles.detail}>
            🏫 {item.classRoomName || "No class"}
          </Text>

          <Text style={styles.detail}>
            {item.gender} • {item.dateOfBirth}
          </Text>
        </View>

        {/* Actions */}
        {canModify && (
          <View style={styles.actionContainer}>
            {/* Edit Button */}
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() =>
                navigation.navigate("EditStudent", {
                  student: item,
                })
              }
            >
              <Text style={styles.editIcon}>✏️</Text>
            </TouchableOpacity>

            {/* Delete Button */}
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => handleRemove(item)}
            >
              <Text style={styles.removeIcon}>🗑️</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.flex}>
      <FlatList
        data={students}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderStudent}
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
            <Text style={styles.emptyIcon}>👨‍🎓</Text>

            <Text style={styles.emptyText}>
              {loading
                ? "Loading students..."
                : "No students yet"}
            </Text>
          </View>
        }
      />

      {canModify && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate("AddStudent")}
        >
          <Text style={styles.fabText}>
            + Add Student
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: "#f0f4f8",
  },

  list: {
    padding: 16,
    paddingBottom: 100,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 18,
  },

  info: {
    flex: 1,
  },

  name: {
    fontSize: 15,
    fontWeight: "700",
    color: "#2c3e50",
  },

  detail: {
    fontSize: 12,
    color: "#7f8c8d",
    marginTop: 3,
  },

  actionContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconBtn: {
    marginLeft: 8,
  },

  editIcon: {
    fontSize: 20,
  },

  removeIcon: {
    fontSize: 20,
  },

  empty: {
    alignItems: "center",
    marginTop: 80,
  },

  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },

  emptyText: {
    fontSize: 15,
    color: "#7f8c8d",
  },

  fab: {
    position: "absolute",
    bottom: 24,
    right: 20,
    backgroundColor: "#2980b9",
    borderRadius: 28,
    paddingVertical: 14,
    paddingHorizontal: 24,
    elevation: 4,
  },

  fabText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});