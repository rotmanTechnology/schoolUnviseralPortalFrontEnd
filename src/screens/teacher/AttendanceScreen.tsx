import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Alert, RefreshControl
} from "react-native";
import {
  markAttendance,
  getClassAttendance,
  getMyClassStudents
} from "../../api/teacher";
import { getTeacherDashboard } from "../../api/dashboard";
import AppButton from "../../components/AppButton";

type Status = "PRESENT" | "ABSENT" | "LATE";

export default function AttendanceScreen() {
  const [classRoomId, setClassRoomId] = useState("");
  const [students, setStudents]       = useState<any[]>([]);
  const [attendance, setAttendance]   = useState<Record<string, Status>>({});
  const [loading, setLoading]         = useState(true);
  const [saving, setSaving]           = useState(false);
  const [refreshing, setRefreshing]   = useState(false);
  const [alreadyMarked, setAlreadyMarked] = useState(false);
  const [successMsg, setSuccessMsg]   = useState("");
  const [noClass, setNoClass]         = useState(false);

  const today = new Date().toISOString().split("T")[0];

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      // ✅ Get teacher class
      const dash = await getTeacherDashboard();
      const classId = dash.classRoomId || "";

      if (!classId) {
        setNoClass(true);
        return;
      }

      setClassRoomId(classId);

      // ✅ Load students
      const studentList = await getMyClassStudents(classId);
      setStudents(studentList);

      // ✅ Check existing attendance
      const existing = await getClassAttendance(classId, today);

      if (existing?.length > 0) {
        setAlreadyMarked(true);
        const map: Record<string, Status> = {};
        existing.forEach((r: any) => {
          map[r.studentId] = r.status as Status;
        });
        setAttendance(map);
      } else {
        // Default = PRESENT
        const map: Record<string, Status> = {};
        studentList.forEach((s: any) => {
          map[s.id] = "PRESENT";
        });
        setAttendance(map);
      }

    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to load");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const setStatus = (id: string, status: Status) => {
    setAttendance(prev => ({ ...prev, [id]: status }));
  };

  const handleSubmit = async () => {
    setSaving(true);
    setSuccessMsg("");

    try {
      const entries = Object.entries(attendance).map(
        ([studentId, status]) => ({ studentId, status })
      );

      await markAttendance({
        classRoomId,
        date: today,
        entries
      });

      setSuccessMsg("✅ Attendance saved successfully!");
      setAlreadyMarked(true);

    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };
  const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  loadingText: {
    color: "#7f8c8d",
    fontSize: 15,
  },

  legend: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#fff",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f4f8",
    alignItems: "center",
  },

  legendItem: {
    fontSize: 12,
    fontWeight: "600",
  },

  legendDate: {
    fontSize: 11,
    color: "#bdc3c7",
  },

  successBox: {
    backgroundColor: "#eafaf1",
    margin: 12,
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#27ae60",
  },

  successText: {
    color: "#1e8449",
    fontSize: 13,
  },

  warningBox: {
    backgroundColor: "#fef9e7",
    margin: 12,
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#e67e22",
  },

  warningText: {
    color: "#e67e22",
    fontSize: 12,
  },

  list: {
    padding: 12,
    paddingBottom: 100,
  },

  row: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    elevation: 1,
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },

  studentInfo: {
    flex: 1,
  },

  studentName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2c3e50",
  },

  studentId: {
    fontSize: 11,
    color: "#bdc3c7",
    marginTop: 2,
  },

  btnGroup: {
    flexDirection: "row",
    gap: 6,
  },

  statusBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
  },

  statusBtnTxt: {
    fontSize: 11,
    fontWeight: "800",
    color: "#7f8c8d",
  },

  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#f0f4f8",
    elevation: 8,
  },

  emptyText: {
    color: "#7f8c8d",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 24,
  },

  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
});

  const colorFor = (s: Status) => {
    if (s === "PRESENT") return "#27ae60";
    if (s === "ABSENT")  return "#e74c3c";
    return "#e67e22";
  };

  // ✅ Loading state
  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>
          Loading your class...
        </Text>
      </View>
    );
  }

  // ✅ No class assigned
  if (noClass) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyIcon}>🏫</Text>
        <Text style={styles.emptyText}>
          You have no class assigned.{"\n"}
          Contact your school admin.
        </Text>
      </View>
    );
  }

  const renderStudent = ({ item }: any) => {
    const status = attendance[item.id] || "PRESENT";

    return (
      <View style={styles.row}>
        <View style={[styles.dot,
          { backgroundColor: colorFor(status) }]} />

        <View style={styles.studentInfo}>
          <Text style={styles.studentName}>
            {item.firstName} {item.lastName}
          </Text>
          <Text style={styles.studentId}>
            {item.studentPassportId}
          </Text>
        </View>

        <View style={styles.btnGroup}>
          {(["PRESENT", "ABSENT", "LATE"] as Status[]).map(s => (
            <TouchableOpacity
              key={s}
              style={[
                styles.statusBtn,
                status === s && { backgroundColor: colorFor(s) }
              ]}
              onPress={() => setStatus(item.id, s)}
            >
              <Text style={[
                styles.statusBtnTxt,
                status === s && { color: "#fff" }
              ]}>
                {s[0]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.flex}>
      {/* Legend */}
      <View style={styles.legend}>
        <Text style={[styles.legendItem, { color: "#27ae60" }]}>
          P = Present
        </Text>
        <Text style={[styles.legendItem, { color: "#e74c3c" }]}>
          A = Absent
        </Text>
        <Text style={[styles.legendItem, { color: "#e67e22" }]}>
          L = Late
        </Text>
        <Text style={styles.legendDate}>{today}</Text>
      </View>

      {successMsg ? (
        <View style={styles.successBox}>
          <Text style={styles.successText}>{successMsg}</Text>
        </View>
      ) : null}

      {alreadyMarked && !successMsg && (
        <View style={styles.warningBox}>
          <Text style={styles.warningText}>
            ⚠️ Already marked today — you can update below
          </Text>
        </View>
      )}

      <FlatList
        data={students}
        keyExtractor={(item) => item.id}
        renderItem={renderStudent}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            colors={["#27ae60"]}
          />
        }
      />

      <View style={styles.footer}>
        <AppButton
          title={alreadyMarked
            ? "Update Attendance"
            : "Save Attendance"}
          onPress={handleSubmit}
          loading={saving}
        />
      </View>
    </View>
  );
}