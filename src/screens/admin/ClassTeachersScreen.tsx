import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";

import {
  getStudentsByClass,
  getUnassignedStudents,
  assignStudentToClass,
} from "../../api/admin";

export default function ClassStudentsScreen({ route }: any) {
  const { classId, className } = route.params;

  const [students, setStudents] = useState<any[]>([]);
  const [unassigned, setUnassigned] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadAssigned = async () => {
    try {
      const data = await getStudentsByClass(classId);
      setStudents(data);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to load students");
    }
  };

  const loadUnassigned = async () => {
    try {
      const data = await getUnassignedStudents(); // ✅ FIXED
      setUnassigned(data);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to load unassigned");
    }
  };

  useEffect(() => {
    loadAssigned();
    loadUnassigned();
  }, []);

  const handleAssign = async (student: any) => {
    try {
      await assignStudentToClass(classId, student.id);

      Alert.alert("Success", "Student assigned");

      loadAssigned();
      loadUnassigned();

    } catch (e: any) {
      Alert.alert("Error", e.message || "Assignment failed");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{className}</Text>

      {/* ASSIGNED STUDENTS */}
      <Text style={styles.section}>📌 Assigned Students</Text>

      <FlatList
        data={students}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.empty}>No students in this class</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text>
              {item.firstName} {item.lastName}
            </Text>
          </View>
        )}
      />

      {/* UNASSIGNED STUDENTS */}
      <Text style={styles.section}>➕ Add Students</Text>

      <FlatList
        data={unassigned}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No available students
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.addCard}
            onPress={() => handleAssign(item)}
          >
            <Text>
              {item.firstName} {item.lastName}
            </Text>

            <Text style={styles.add}>+ Add</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f0f4f8",
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 10,
  },

  section: {
    marginTop: 16,
    fontWeight: "600",
  },

  card: {
    backgroundColor: "#fff",
    padding: 12,
    marginTop: 8,
    borderRadius: 10,
  },

  addCard: {
    backgroundColor: "#fff",
    padding: 12,
    marginTop: 8,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  add: {
    color: "#2980b9",
    fontWeight: "700",
  },

  empty: {
    marginTop: 10,
    color: "#7f8c8d",
  },
});