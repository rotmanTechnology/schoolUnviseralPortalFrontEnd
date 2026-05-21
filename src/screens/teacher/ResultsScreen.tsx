import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert
} from "react-native";
import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";
import {
  getClassResults, enterBulkScores,
  getScoreConfig, publishResults
} from "../../api/teacher";

export default function ResultsScreen() {
  const [tab, setTab] = useState<"enter"|"view">("enter");

  // Enter scores
  const [classRoomId, setClassRoomId] = useState("");
  const [subject, setSubject]         = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [term, setTerm]               = useState("");
  const [grade, setGrade]             = useState("");
  const [config, setConfig]           = useState<any>(null);
  const [students, setStudents]       = useState<any[]>([]);
  const [scores, setScores] = useState<Record<string, Record<string, string>>>({});
  const [loading, setLoading]         = useState(false);
  const [successMsg, setSuccessMsg]   = useState("");
  const [errorMsg, setErrorMsg]       = useState("");

  // View results
  const [results, setResults]         = useState<any>(null);

  const handleLoadConfig = async () => {
    if (!grade || !academicYear) {
      setErrorMsg("Enter grade and academic year first");
      return;
    }
    setLoading(true);
    setErrorMsg("");
    try {
      const cfg = await getScoreConfig(grade, academicYear);
      setConfig(cfg);
      setSuccessMsg(
        `✅ Config loaded: ${cfg.components
          .map((c: any) => `${c.name}(${c.maxScore})`)
          .join(" + ")} = 100`
      );
    } catch (e: any) {
      setErrorMsg(e.message || "No config found for this grade");
    } finally {
      setLoading(false);
    }
  };

  const updateScore = (
    studentId: string,
    component: string,
    value: string
  ) => {
    setScores(prev => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        [component]: value,
      }
    }));
  };

  const handleSubmitScores = async () => {
    if (!classRoomId || !subject || !academicYear ||
        !term || !config) {
      setErrorMsg(
        "Fill all fields and load score config first"
      );
      return;
    }
    setLoading(true);
    setSuccessMsg("");
    setErrorMsg("");
    try {
      const scoreEntries = Object.entries(scores).map(
        ([studentId, components]) => ({
          studentId,
          componentScores: Object.fromEntries(
            Object.entries(components).map(
              ([k, v]) => [k, parseFloat(v) || 0]
            )
          )
        })
      );
      const result = await enterBulkScores({
        classRoomId, subject, academicYear, term,
        scores: scoreEntries,
      });
      setSuccessMsg(
        `✅ ${result.saved} scores saved!\n` +
        (result.errors?.length
          ? `⚠️ ${result.errors.length} errors`
          : "All scores saved successfully.")
      );
    } catch (e: any) {
      setErrorMsg(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleViewResults = async () => {
    if (!classRoomId || !academicYear || !term) {
      setErrorMsg("Fill class ID, academic year and term");
      return;
    }
    setLoading(true);
    try {
      const data = await getClassResults(
        classRoomId, academicYear, term
      );
      setResults(data);
      setErrorMsg("");
    } catch (e: any) {
      setErrorMsg(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    Alert.alert(
      "Publish Results",
      "Parents will be able to see results. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Publish",
          onPress: async () => {
            try {
              await publishResults(
                classRoomId, academicYear, term
              );
              Alert.alert(
                "Published ✅",
                "Results are now visible to parents"
              );
            } catch (e: any) {
              Alert.alert("Error", e.message);
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.flex}>
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === "enter" && styles.activeTab]}
          onPress={() => setTab("enter")}
        >
          <Text style={[styles.tabText,
            tab === "enter" && styles.activeTabText]}>
            ✏️ Enter Scores
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === "view" && styles.activeTab]}
          onPress={() => setTab("view")}
        >
          <Text style={[styles.tabText,
            tab === "view" && styles.activeTabText]}>
            📊 View Results
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {successMsg ? (
          <View style={styles.successBox}>
            <Text style={styles.successText}>{successMsg}</Text>
          </View>
        ) : null}
        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        {tab === "enter" ? (
          <>
            <Text style={styles.sectionTitle}>Enter Scores</Text>
            <AppInput label="Class ID"
              placeholder="Paste class ID"
              value={classRoomId}
              onChangeText={setClassRoomId} />
            <AppInput label="Grade"
              placeholder="e.g. JSS1, Primary 3"
              value={grade} onChangeText={setGrade} />
            <AppInput label="Academic Year"
              placeholder="e.g. 2025/2026"
              value={academicYear}
              onChangeText={setAcademicYear} />
            <AppInput label="Term"
              placeholder="FIRST, SECOND or THIRD"
              value={term} onChangeText={setTerm} />
            <AppInput label="Subject"
              placeholder="e.g. Mathematics"
              value={subject} onChangeText={setSubject} />

            <AppButton
              title="Load Score Config"
              onPress={handleLoadConfig}
              loading={loading}
              variant="outline"
              style={{ marginBottom: 16 }}
            />

            {config && (
              <View style={styles.configBox}>
                <Text style={styles.configTitle}>
                  Score Structure:
                </Text>
                {config.components.map((c: any) => (
                  <Text key={c.name} style={styles.configItem}>
                    {c.name}: max {c.maxScore} marks
                  </Text>
                ))}
                <Text style={styles.configNote}>
                  Enter student IDs and scores below.
                  Paste one student ID per entry.
                </Text>
              </View>
            )}

            {config && (
              <AppButton
                title="Submit All Scores"
                onPress={handleSubmitScores}
                loading={loading}
              />
            )}
          </>
        ) : (
          <>
            <Text style={styles.sectionTitle}>
              Class Results
            </Text>
            <AppInput label="Class ID"
              placeholder="Paste class ID"
              value={classRoomId}
              onChangeText={setClassRoomId} />
            <AppInput label="Academic Year"
              placeholder="e.g. 2025/2026"
              value={academicYear}
              onChangeText={setAcademicYear} />
            <AppInput label="Term"
              placeholder="FIRST, SECOND or THIRD"
              value={term} onChangeText={setTerm} />

            <AppButton
              title="View Results"
              onPress={handleViewResults}
              loading={loading}
              variant="outline"
              style={{ marginBottom: 16 }}
            />

            {results && (
              <>
                <View style={styles.resultsSummary}>
                  <Text style={styles.resultsClass}>
                    {results.className}
                  </Text>
                  <Text style={styles.resultsCount}>
                    {results.totalStudents} students
                  </Text>
                </View>

                {results.standings?.map((s: any) => (
                  <View key={s.studentId}
                        style={styles.standingCard}>
                    <View style={styles.standingLeft}>
                      <Text style={styles.position}>
                        #{s.position}
                      </Text>
                      <View>
                        <Text style={styles.standingName}>
                          {s.studentName}
                        </Text>
                        <Text style={styles.standingGrade}>
                          {s.grade} — {s.average}%
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}

                <AppButton
                  title="📢 Publish to Parents"
                  onPress={handlePublish}
                  style={{ marginTop: 16 }}
                />
              </>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },
  tabs: {
    flexDirection: "row", backgroundColor: "#fff",
    elevation: 2,
  },
  tab: {
    flex: 1, paddingVertical: 14, alignItems: "center",
    borderBottomWidth: 3, borderBottomColor: "transparent",
  },
  activeTab: { borderBottomColor: "#27ae60" },
  tabText: {
    fontSize: 14, fontWeight: "600", color: "#7f8c8d",
  },
  activeTabText: { color: "#27ae60" },
  content: { padding: 20, paddingBottom: 60 },
  sectionTitle: {
    fontSize: 18, fontWeight: "700",
    color: "#2c3e50", marginBottom: 20,
  },
  configBox: {
    backgroundColor: "#ebf5fb", borderRadius: 12,
    padding: 16, marginBottom: 16,
    borderLeftWidth: 4, borderLeftColor: "#2980b9",
  },
  configTitle: {
    fontSize: 14, fontWeight: "700",
    color: "#2c3e50", marginBottom: 8,
  },
  configItem: {
    fontSize: 13, color: "#2c3e50", marginBottom: 4,
  },
  configNote: {
    fontSize: 12, color: "#7f8c8d",
    marginTop: 8, lineHeight: 18,
  },
  successBox: {
    backgroundColor: "#eafaf1", borderRadius: 12,
    padding: 16, marginBottom: 16,
    borderLeftWidth: 4, borderLeftColor: "#27ae60",
  },
  successText: { color: "#1e8449", fontSize: 14, lineHeight: 22 },
  errorBox: {
    backgroundColor: "#fdecea", borderRadius: 12,
    padding: 16, marginBottom: 16,
    borderLeftWidth: 4, borderLeftColor: "#e74c3c",
  },
  errorText: { color: "#c0392b", fontSize: 14 },
  resultsSummary: {
    backgroundColor: "#fff", borderRadius: 12,
    padding: 16, marginBottom: 12, elevation: 2,
    flexDirection: "row", justifyContent: "space-between",
  },
  resultsClass: {
    fontSize: 16, fontWeight: "700", color: "#2c3e50",
  },
  resultsCount: { fontSize: 14, color: "#7f8c8d" },
  standingCard: {
    backgroundColor: "#fff", borderRadius: 10,
    padding: 14, marginBottom: 8,
    flexDirection: "row", alignItems: "center",
    elevation: 1,
  },
  standingLeft: {
    flexDirection: "row", alignItems: "center", flex: 1,
  },
  position: {
    fontSize: 20, fontWeight: "800", color: "#2980b9",
    width: 40,
  },
  standingName: {
    fontSize: 14, fontWeight: "700", color: "#2c3e50",
  },
  standingGrade: { fontSize: 13, color: "#7f8c8d", marginTop: 2 },
});