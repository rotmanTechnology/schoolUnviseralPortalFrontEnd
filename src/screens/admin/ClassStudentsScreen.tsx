import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";

import {
  getStudentsByClass,
  getUnassignedStudents,
  assignStudentToClass,
} from "../../api/admin";

export default function ClassStudentsScreen({
  route,
  navigation,
}: any) {

  const { classId, className } = route.params;

  const [assigned, setAssigned] = useState<any[]>([]);
  const [available, setAvailable] = useState<any[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const [tab, setTab] = useState<"assigned" | "available">("assigned");
  const [search, setSearch] = useState("");

  // ── LOAD ASSIGNED STUDENTS ─────────────────────────
  const loadAssigned = async () => {
    try {
      const data = await getStudentsByClass(classId);
      setAssigned(data);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to load students");
    }
  };

  // ── LOAD AVAILABLE STUDENTS ────────────────────────
  const loadAvailable = async () => {
    try {
      const data = await getUnassignedStudents();
      setAvailable(data);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to load students");
    }
  };

  useEffect(() => {
    loadAssigned();
    loadAvailable();
  }, []);

  // ── TOGGLE SELECTION ───────────────────────────────
  const toggleSelect = (id: string) => {
    const copy = new Set(selected);

    if (copy.has(id)) {
      copy.delete(id);
    } else {
      copy.add(id);
    }

    setSelected(copy);
  };

  // ── BULK ASSIGN ────────────────────────────────────
  const handleBulkAssign = async () => {
    try {
      const promises = Array.from(selected).map((studentId) =>
        assignStudentToClass(classId, studentId)
      );

      await Promise.all(promises);

      Alert.alert("Success", "Students assigned successfully");

      setSelected(new Set());

      loadAssigned();
      loadAvailable();

    } catch (e: any) {
      Alert.alert("Error", e.message || "Bulk assign failed");
    }
  };

  // ── SEARCH FILTERS ─────────────────────────────────
  const filteredAssigned = useMemo(() => {
    return assigned.filter((s) =>
      `${s.firstName} ${s.lastName}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [assigned, search]);

  const filteredAvailable = useMemo(() => {
    return available.filter((s) =>
      `${s.firstName} ${s.lastName}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [available, search]);

  // ── RENDER STUDENT ─────────────────────────────────
  const renderStudent = ({ item }: any) => {

    const isSelected = selected.has(item.id);

    return (
      <TouchableOpacity
        style={[
          styles.card,
          isSelected && styles.selectedCard,
        ]}
        onPress={() => {

          // ASSIGNED TAB → OPEN PROFILE
          if (tab === "assigned") {

            navigation.navigate("StudentProfile", {
              studentId: item.id,
              studentName: `${item.firstName} ${item.lastName}`,
            });

          } else {

            // AVAILABLE TAB → SELECT STUDENT
            toggleSelect(item.id);
          }
        }}
      >

        <View style={styles.rowBetween}>

          <View>
            <Text style={styles.name}>
              {item.firstName} {item.lastName}
            </Text>

            {item.studentPassportId && (
              <Text style={styles.subText}>
                ID: {item.studentPassportId}
              </Text>
            )}
          </View>

          {tab === "assigned" && (
            <Text style={styles.viewProfile}>
              View Profile →
            </Text>
          )}
        </View>

        {tab === "available" && (
          <Text style={styles.selectText}>
            {isSelected ? "✓ Selected" : "Tap to select"}
          </Text>
        )}

      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>

      {/* HEADER */}
      <Text style={styles.title}>
        {className}
      </Text>

      {/* SEARCH */}
      <TextInput
        placeholder="Search student..."
        value={search}
        onChangeText={setSearch}
        style={styles.search}
      />

      {/* TABS */}
      <View style={styles.tabs}>

        <TouchableOpacity
          style={[
            styles.tab,
            tab === "assigned" && styles.activeTab,
          ]}
          onPress={() => setTab("assigned")}
        >
          <Text
            style={[
              styles.tabText,
              tab === "assigned" && styles.activeTabText,
            ]}
          >
            Assigned ({assigned.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            tab === "available" && styles.activeTab,
          ]}
          onPress={() => setTab("available")}
        >
          <Text
            style={[
              styles.tabText,
              tab === "available" && styles.activeTabText,
            ]}
          >
            Available ({available.length})
          </Text>
        </TouchableOpacity>

      </View>

      {/* LIST */}
      <FlatList
        data={
          tab === "assigned"
            ? filteredAssigned
            : filteredAvailable
        }
        keyExtractor={(item) => item.id}
        renderItem={renderStudent}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      {/* BULK ASSIGN BUTTON */}
      {tab === "available" && selected.size > 0 && (
        <TouchableOpacity
          style={styles.bulkBtn}
          onPress={handleBulkAssign}
        >
          <Text style={styles.bulkText}>
            Assign {selected.size} Students
          </Text>
        </TouchableOpacity>
      )}

    </View>
  );
}

// ── STYLES ─────────────────────────────────────────────
const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f0f4f8",
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 14,
    color: "#2c3e50",
  },

  search: {
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 12,
    fontSize: 14,
  },

  tabs: {
    flexDirection: "row",
    marginBottom: 14,
    gap: 10,
  },

  tab: {
    flex: 1,
    backgroundColor: "#fff",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  activeTab: {
    backgroundColor: "#d6eaf8",
    borderWidth: 1,
    borderColor: "#2980b9",
  },

  tabText: {
    color: "#7f8c8d",
    fontWeight: "600",
  },

  activeTabText: {
    color: "#2980b9",
    fontWeight: "700",
  },

  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
  },

  selectedCard: {
    borderWidth: 2,
    borderColor: "#27ae60",
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  name: {
    fontSize: 15,
    fontWeight: "700",
    color: "#2c3e50",
  },

  subText: {
    marginTop: 4,
    color: "#7f8c8d",
    fontSize: 12,
  },

  viewProfile: {
    color: "#2980b9",
    fontSize: 12,
    fontWeight: "700",
  },

  selectText: {
    marginTop: 8,
    fontSize: 12,
    color: "#7f8c8d",
  },

  bulkBtn: {
    backgroundColor: "#27ae60",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    position: "absolute",
    bottom: 20,
    left: 16,
    right: 16,
  },

  bulkText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },

});