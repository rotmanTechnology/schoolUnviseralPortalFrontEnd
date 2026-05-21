// src/screens/admin/AssignStudentScreen.tsx

import React, { useEffect, useState } from "react";
import {
  View,
 Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";

import {
  getUnassignedStudents,
  assignStudentToClass,
} from "../../api/admin";

export default function AssignStudentScreen({
  route,
  navigation,
}: any) {

  const { classId, className } = route.params;

  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadStudents = async () => {
    try {
      setLoading(true);

      const data = await getUnassignedStudents();

      setStudents(data);

    } catch (e: any) {
      Alert.alert(
        "Error",
        e.message || "Failed to load students"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleAssign = async (studentId: string) => {
    try {

      await assignStudentToClass(classId, studentId);

      Alert.alert(
        "Success",
        "Student assigned successfully"
      );

      loadStudents();

    } catch (e: any) {

      Alert.alert(
        "Error",
        e.message || "Assignment failed"
      );
    }
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>

      <View style={{ flex: 1 }}>
        <Text style={styles.name}>
          {item.firstName} {item.lastName}
        </Text>

        <Text style={styles.sub}>
          {item.studentPassportId}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.assignBtn}
        onPress={() => handleAssign(item.id)}
      >
        <Text style={styles.assignText}>
          Assign
        </Text>
      </TouchableOpacity>

    </View>
  );

  return (
    <View style={styles.container}>

      <Text style={styles.title}>
        Assign Student to {className}
      </Text>

      <FlatList
        data={students}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshing={loading}
        onRefresh={loadStudents}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No unassigned students
          </Text>
        }
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f6f8",
    padding: 16,
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
    color: "#2c3e50",
  },

  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
  },

  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2c3e50",
  },

  sub: {
    color: "#7f8c8d",
    marginTop: 4,
  },

  assignBtn: {
    backgroundColor: "#27ae60",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },

  assignText: {
    color: "#fff",
    fontWeight: "700",
  },

  empty: {
    textAlign: "center",
    marginTop: 40,
    color: "#7f8c8d",
  },
});