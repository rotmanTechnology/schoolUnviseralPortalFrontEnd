import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert
} from "react-native";
import { getMyChildren, getChildTimetable } from "../../api/parent";

const DAYS = [
  "MONDAY", "TUESDAY", "WEDNESDAY",
  "THURSDAY", "FRIDAY"
];

export default function ChildTimetableScreen() {
  const [children, setChildren]   = useState<any[]>([]);
  const [selected, setSelected]   = useState<any>(null);
  const [timetable, setTimetable] = useState<any>({});
  const [selectedDay, setSelectedDay] = useState("MONDAY");
  const [loading, setLoading]     = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getMyChildren();
      setChildren(data);
      if (data.length > 0) {
        setSelected(data[0]);
        if (data[0].classRoomId) {
          const tt = await getChildTimetable(
            data[0].classRoomId
          );
          setTimetable(tt);
        }
      }
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const dayEntries = timetable[selectedDay] || [];

  return (
    <View style={styles.flex}>
      {/* Child selector */}
      {children.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.childSelector}
          contentContainerStyle={{ paddingHorizontal: 12,
            alignItems: "center" }}
        >
          {children.map((child: any) => (
            <TouchableOpacity
              key={child.studentId}
              style={[styles.childBtn,
                selected?.studentId === child.studentId
                  && styles.childBtnActive]}
              onPress={async () => {
                setSelected(child);
                if (child.classRoomId) {
                  const tt = await getChildTimetable(
                    child.classRoomId
                  );
                  setTimetable(tt);
                }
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
            style={[styles.dayBtn,
              selectedDay === day && styles.activeDayBtn]}
            onPress={() => setSelectedDay(day)}
          >
            <Text style={[styles.dayBtnText,
              selectedDay === day && styles.activeDayText]}>
              {day.slice(0, 3)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.content}>
        {loading ? (
          <Text style={styles.loadingText}>Loading...</Text>
        ) : dayEntries.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📅</Text>
            <Text style={styles.emptyText}>
              No timetable for {selectedDay}
            </Text>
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
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },
  childSelector: { maxHeight: 52, backgroundColor: "#fff" },
  childBtn: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 20, marginRight: 8,
    backgroundColor: "#f0f4f8",
    borderWidth: 2, borderColor: "#ddd",
  },
  childBtnActive: { borderColor: "#8e44ad" },
  childBtnText: {
    fontSize: 13, color: "#7f8c8d", fontWeight: "600",
  },
  childBtnTextActive: { color: "#8e44ad" },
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
  activeDayBtn: { backgroundColor: "#8e44ad" },
  dayBtnText: {
    fontSize: 13, fontWeight: "600", color: "#7f8c8d",
  },
  activeDayText: { color: "#fff" },
  content: { padding: 16, paddingBottom: 40 },
  loadingText: {
    textAlign: "center", color: "#7f8c8d",
    marginTop: 40, fontSize: 15,
  },
  empty: { alignItems: "center", marginTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 15, color: "#7f8c8d" },
  entryCard: {
    backgroundColor: "#fff", borderRadius: 10,
    padding: 14, marginBottom: 10,
    flexDirection: "row", alignItems: "center",
    elevation: 1,
  },
  periodBadge: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "#8e44ad",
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
});