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

import {
  getClasses,
  submitDeleteClass,
} from "../../api/admin";

import { useAuth } from "../../context/AuthContext";

export default function ClassListScreen({
  navigation,
}: any) {

  const { user } = useAuth();

  const [classes, setClasses] =
    useState<any[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const canModify =
    user?.role === "SCHOOL_ADMIN" ||
    user?.role === "SCHOOL_ADMIN_MAKER";

  const load = async (
    isRefresh = false
  ) => {

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {

      const data = await getClasses();

      setClasses(data);

    } catch (e: any) {

      Alert.alert(
        "Error",
        e.message || "Failed to load classes"
      );

    } finally {

      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = (item: any) => {

    Alert.alert(
      "Remove Class",
      `Delete ${item.fullName}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {

            try {

              await submitDeleteClass(
                item.id
              );

              load();

            } catch (e: any) {

              Alert.alert(
                "Error",
                e.message
              );
            }
          },
        },
      ]
    );
  };

  const renderClass = ({ item }: any) => (

    <View style={styles.card}>

      <View style={{ flex: 1 }}>

        <Text style={styles.className}>
          {item.fullName}
        </Text>

        <Text style={styles.detail}>
          {item.academicYear} •{" "}
          {item.currentTerm} Term
        </Text>

        <Text style={styles.detail}>
          👨‍🎓 {item.studentCount || 0} students
        </Text>

        {/* ACTION BUTTONS */}

        <View style={styles.actions}>

          {/* VIEW STUDENTS */}

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() =>
              navigation.navigate(
                "ClassStudents",
                {
                  classId: item.id,
                  className:
                    item.fullName,
                }
              )
            }
          >
            <Text style={styles.btnText}>
              Students
            </Text>
          </TouchableOpacity>

          {/* ASSIGN STUDENT */}

          {canModify && (
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() =>
                navigation.navigate(
                  "AssignStudent",
                  {
                    classId: item.id,
                    className:
                      item.fullName,
                  }
                )
              }
            >
              <Text style={styles.btnText}>
                Assign Student
              </Text>
            </TouchableOpacity>
          )}

          {/* ASSIGN TEACHER */}

          {canModify && (
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() =>
                navigation.navigate(
                  "AssignTeacher",
                  {
                    classId: item.id,
                    className:
                      item.fullName,
                  }
                )
              }
            >
              <Text style={styles.btnText}>
                Assign Teacher
              </Text>
            </TouchableOpacity>
          )}

        </View>

      </View>

      {/* DELETE */}

      {canModify && (

        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() =>
            handleDelete(item)
          }
        >
          <Text style={styles.deleteText}>
            🗑️
          </Text>
        </TouchableOpacity>

      )}

    </View>
  );

  return (
    <View style={styles.container}>

      <FlatList
        data={classes}
        keyExtractor={(item) => item.id}
        renderItem={renderClass}
        contentContainerStyle={{
          paddingBottom: 100,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() =>
              load(true)
            }
            colors={["#2980b9"]}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>
              🏫
            </Text>

            <Text style={styles.emptyText}>
              {loading
                ? "Loading classes..."
                : "No classes found"}
            </Text>
          </View>
        }
      />

      {/* ADD CLASS */}

      {canModify && (

        <TouchableOpacity
          style={styles.fab}
          onPress={() =>
            navigation.navigate(
              "AddClass"
            )
          }
        >
          <Text style={styles.fabText}>
            + Add Class
          </Text>
        </TouchableOpacity>

      )}

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#f0f4f8",
    padding: 16,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    flexDirection: "row",
    elevation: 2,
  },

  className: {
    fontSize: 17,
    fontWeight: "700",
    color: "#2c3e50",
  },

  detail: {
    fontSize: 13,
    color: "#7f8c8d",
    marginTop: 4,
  },

  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },

  primaryBtn: {
    backgroundColor: "#2980b9",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },

  secondaryBtn: {
    backgroundColor: "#16a085",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },

  btnText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },

  deleteBtn: {
    justifyContent: "center",
    paddingLeft: 12,
  },

  deleteText: {
    fontSize: 20,
  },

  empty: {
    alignItems: "center",
    marginTop: 80,
  },

  emptyIcon: {
    fontSize: 50,
    marginBottom: 12,
  },

  emptyText: {
    color: "#7f8c8d",
    fontSize: 15,
  },

  fab: {
    position: "absolute",
    right: 20,
    bottom: 24,
    backgroundColor: "#2980b9",
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 30,
    elevation: 4,
  },

  fabText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },

});