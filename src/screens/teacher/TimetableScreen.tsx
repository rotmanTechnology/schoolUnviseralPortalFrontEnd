import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert
} from "react-native";
import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";
import {
  getClassTimetable, saveDayTimetable
} from "../../api/teacher";
import { getTeacherDashboard } from "../../api/dashboard";

const DAYS = [
  "MONDAY", "TUESDAY", "WEDNESDAY",
  "THURSDAY", "FRIDAY"
];

export default function TimetableScreen() {
  const [classRoomId, setClassRoomId] = useState("");
  const [timetable, setTimetable]     = useState<any>({});
  const [selectedDay, setSelectedDay] = useState("MONDAY");
  const [loading, setLoading]         = useState(true);
  const [saving, setSaving]           = useState(false);
  const [editing, setEditing]         = useState(false);

  // Edit state for one day
  const [editEntries, setEditEntries] = useState<any[]>([]);

  const load = async () => {
    setLoading(true);
    try {
      const dash = await getTeacherDashboard();
      const classId = dash.classRoomId ||
        dash.assignedClassId || "";
      if (!classId) return;
      setClassRoomId(classId);
      const data = await getClassTimetable(classId);
      setTimetable(data);
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const startEditing = () => {
    const dayEntries = timetable[selectedDay] || [];
    if (dayEntries.length === 0) {
      // Start with 6 empty periods
      setEditEntries(
        Array.from({ length: 6 }, (_, i) => ({
          periodNumber: i + 1,
          subject: "",
          startTime: "",
          endTime: "",
        }))
      );
    } else {
      setEditEntries([...dayEntries]);
    }
    setEditing(true);
  };

  const updateEntry = (
    index: number,
    field: string,
    value: string
  ) => {
    setEditEntries(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const validEntries = editEntries.filter(
        e => e.subject.trim()
      );
      await saveDayTimetable(
        classRoomId, selectedDay, validEntries
      );
      Alert.alert("Saved ✅", "Timetable updated");
      setEditing(false);
      load();
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setSaving(false);
    }
  };

  const dayEntries = timetable[selectedDay] || [];

  return (
    <View style={styles.flex}>
      {/* Day selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.dayScroll}
        contentContainerStyle={styles.dayScrollContent}
      >
        {DAYS.map(day => (
          <TouchableOpacity
            key={day}
            style={[
              styles.dayBtn,
              selectedDay === day && styles.activeDayBtn
            ]}
            onPress={() => {
              setSelectedDay(day);
              setEditing(false);
            }}
          >
            <Text style={[
              styles.dayBtnText,
              selectedDay === day && styles.activeDayText
            ]}>
              {day.slice(0, 3)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.content}>
        {loading ? (
          <Text style={styles.loadingText}>
            Loading timetable...
          </Text>
        ) : editing ? (
          <>
            <Text style={styles.sectionTitle}>
              Edit {selectedDay}
            </Text>
            {editEntries.map((entry, i) => (
              <View key={i} style={styles.periodCard}>
                <Text style={styles.periodLabel}>
                  Period {entry.periodNumber}
                </Text>
                <AppInput
                  label="Subject"
                  placeholder="e.g. Mathematics"
                  value={entry.subject}
                  onChangeText={v => updateEntry(i, "subject", v)}
                />
                <View style={styles.timeRow}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <AppInput
                      label="Start Time"
                      placeholder="08:00"
                      value={entry.startTime}
                      onChangeText={v =>
                        updateEntry(i, "startTime", v)}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppInput
                      label="End Time"
                      placeholder="08:45"
                      value={entry.endTime}
                      onChangeText={v =>
                        updateEntry(i, "endTime", v)}
                    />
                  </View>
                </View>
              </View>
            ))}
            <View style={styles.editActions}>
              <AppButton
                title="Save Timetable"
                onPress={handleSave}
                loading={saving}
              />
              <AppButton
                title="Cancel"
                onPress={() => setEditing(false)}
                variant="outline"
                style={{ marginTop: 8 }}
              />
            </View>
          </>
        ) : (
          <>
            <View style={styles.dayHeader}>
              <Text style={styles.sectionTitle}>
                {selectedDay}
              </Text>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={startEditing}
              >
                <Text style={styles.editBtnText}>
                  ✏️ Edit
                </Text>
              </TouchableOpacity>
            </View>

            {dayEntries.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyIcon}>📅</Text>
                <Text style={styles.emptyText}>
                  No timetable for {selectedDay}
                </Text>
                <TouchableOpacity
                  style={styles.addBtn}
                  onPress={startEditing}
                >
                  <Text style={styles.addBtnText}>
                    + Add Timetable
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              dayEntries.map((entry: any) => (
                <View key={entry.id || entry.periodNumber}
                      style={styles.entryCard}>
                  <View style={styles.periodBadge}>
                    <Text style={styles.periodBadgeText}>
                      {entry.periodNumber}
                    </Text>
                  </View>
                  <View style={styles.entryInfo}>
                    <Text style={styles.entrySubject}>
                      {entry.subject}
                    </Text>
                    {entry.startTime && (
                      <Text style={styles.entryTime}>
                        {entry.startTime} — {entry.endTime}
                      </Text>
                    )}
                  </View>
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },
  dayScroll: {
    backgroundColor: "#fff", maxHeight: 56,
    borderBottomWidth: 1, borderBottomColor: "#f0f4f8",
  },
  dayScrollContent: {
    paddingHorizontal: 12, alignItems: "center",
    paddingVertical: 8,
  },
  dayBtn: {
    paddingHorizontal: 16, paddingVertical: 6,
    borderRadius: 20, marginRight: 8,
    backgroundColor: "#f0f4f8",
  },
  activeDayBtn: { backgroundColor: "#27ae60" },
  dayBtnText: { fontSize: 13, fontWeight: "600", color: "#7f8c8d" },
  activeDayText: { color: "#fff" },
  content: { padding: 20, paddingBottom: 60 },
  dayHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18, fontWeight: "700", color: "#2c3e50",
  },
  editBtn: {
    backgroundColor: "#ebf5fb", paddingHorizontal: 14,
    paddingVertical: 7, borderRadius: 20,
  },
  editBtnText: {
    color: "#2980b9", fontSize: 13, fontWeight: "600",
  },
  entryCard: {
    backgroundColor: "#fff", borderRadius: 10,
    padding: 14, marginBottom: 10,
    flexDirection: "row", alignItems: "center",
    elevation: 1,
  },
  periodBadge: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "#27ae60",
    justifyContent: "center", alignItems: "center",
    marginRight: 12,
  },
  periodBadgeText: {
    color: "#fff", fontWeight: "700", fontSize: 14,
  },
  entryInfo: { flex: 1 },
  entrySubject: {
    fontSize: 15, fontWeight: "700", color: "#2c3e50",
  },
  entryTime: { fontSize: 12, color: "#7f8c8d", marginTop: 2 },
  empty: {
    alignItems: "center", marginTop: 60,
  },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 15, color: "#7f8c8d", marginBottom: 20 },
  addBtn: {
    backgroundColor: "#27ae60", borderRadius: 20,
    paddingHorizontal: 20, paddingVertical: 10,
  },
  addBtnText: {
    color: "#fff", fontWeight: "700", fontSize: 14,
  },
  periodCard: {
    backgroundColor: "#fff", borderRadius: 12,
    padding: 16, marginBottom: 12, elevation: 2,
  },
  periodLabel: {
    fontSize: 14, fontWeight: "700",
    color: "#2c3e50", marginBottom: 10,
  },
  timeRow: { flexDirection: "row" },
  editActions: { marginTop: 8 },
  loadingText: {
    textAlign: "center", color: "#7f8c8d",
    marginTop: 40, fontSize: 15,
  },
});