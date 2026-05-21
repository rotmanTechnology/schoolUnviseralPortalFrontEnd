import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, RefreshControl
} from "react-native";
import { getMyChildren, getChildReportCard } from "../../api/parent";
import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";

export default function ChildResultsScreen() {
  const [children, setChildren]   = useState<any[]>([]);
  const [selected, setSelected]   = useState<any>(null);
  const [report, setReport]       = useState<any>(null);
  const [loading, setLoading]     = useState(true);
  const [fetching, setFetching]   = useState(false);
  const [academicYear, setAcademicYear] = useState("");
  const [term, setTerm]           = useState("");
  const [errorMsg, setErrorMsg]   = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const data = await getMyChildren();
      setChildren(data);
      if (data.length > 0) setSelected(data[0]);
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleFetchReport = async () => {
    if (!selected || !academicYear || !term) {
      setErrorMsg("Select a child, academic year and term");
      return;
    }
    setFetching(true);
    setErrorMsg("");
    setReport(null);
    try {
      const data = await getChildReportCard(
        selected.studentId, academicYear, term
      );
      setReport(data);
    } catch (e: any) {
      setErrorMsg(
        e.response?.data?.message ||
        e.message ||
        "Results not published yet"
      );
    } finally {
      setFetching(false);
    }
  };

  const gradeColor = (grade: string) => {
    if (["A1"].includes(grade)) return "#27ae60";
    if (["B2", "B3"].includes(grade)) return "#2980b9";
    if (["C4", "C5", "C6"].includes(grade)) return "#e67e22";
    return "#e74c3c";
  };

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
    >
      {/* Child selector */}
      {children.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.childSelector}
        >
          {children.map((child: any) => (
            <TouchableOpacity
              key={child.studentId}
              style={[styles.childBtn,
                selected?.studentId === child.studentId
                  && styles.childBtnActive]}
              onPress={() => {
                setSelected(child);
                setReport(null);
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

      {/* Fetch form */}
      <View style={styles.fetchForm}>
        <AppInput
          label="Academic Year"
          placeholder="e.g. 2025/2026"
          value={academicYear}
          onChangeText={setAcademicYear}
        />
        <AppInput
          label="Term"
          placeholder="FIRST, SECOND or THIRD"
          value={term}
          onChangeText={setTerm}
        />
        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}
        <AppButton
          title="View Report Card"
          onPress={handleFetchReport}
          loading={fetching}
        />
      </View>

      {/* Report Card */}
      {report && (
        <>
          {/* Header */}
          <View style={styles.reportHeader}>
            <Text style={styles.schoolName}>
              {report.schoolName}
            </Text>
            <Text style={styles.reportTitle}>
              REPORT CARD
            </Text>
            <Text style={styles.studentName}>
              {report.studentName}
            </Text>
            <Text style={styles.reportMeta}>
              {report.className} | {report.term} Term |{" "}
              {report.academicYear}
            </Text>
            <Text style={styles.passportId}>
              ID: {report.studentPassportId}
            </Text>
          </View>

          {/* Summary */}
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue,
                { color: gradeColor(report.overallGrade) }]}>
                {report.overallGrade}
              </Text>
              <Text style={styles.summaryLabel}>Grade</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {report.average}%
              </Text>
              <Text style={styles.summaryLabel}>Average</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {report.classPosition}/
                {report.totalStudentsInClass}
              </Text>
              <Text style={styles.summaryLabel}>Position</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {report.attendancePercentage}%
              </Text>
              <Text style={styles.summaryLabel}>Attendance</Text>
            </View>
          </View>

          {/* Subjects */}
          <Text style={styles.sectionTitle}>
            Subject Results
          </Text>
          {report.subjectResults?.map(
            (sub: any, i: number) => (
              <View key={i} style={styles.subjectCard}>
                <View style={styles.subjectLeft}>
                  <Text style={styles.subjectName}>
                    {sub.subject}
                  </Text>
                  <Text style={styles.subjectComponents}>
                    {sub.componentScores?.map(
                      (c: any) =>
                        `${c.name}: ${c.score}/${c.maxScore}`
                    ).join(" | ")}
                  </Text>
                  <Text style={styles.subjectPosition}>
                    Position: {sub.subjectPosition}
                  </Text>
                </View>
                <View style={styles.subjectRight}>
                  <Text style={[styles.subjectTotal,
                    { color: gradeColor(sub.grade) }]}>
                    {sub.total}
                  </Text>
                  <Text style={[styles.subjectGrade,
                    { color: gradeColor(sub.grade) }]}>
                    {sub.grade}
                  </Text>
                  <Text style={styles.subjectRemark}>
                    {sub.remark}
                  </Text>
                </View>
              </View>
            )
          )}

          {/* Teacher Remark */}
          {report.teacherRemark && (
            <View style={styles.remarkBox}>
              <Text style={styles.remarkLabel}>
                Teacher's Remark:
              </Text>
              <Text style={styles.remarkText}>
                {report.teacherRemark}
              </Text>
            </View>
          )}

          {/* Cumulative */}
          <View style={styles.cumulativeBox}>
            <Text style={styles.cumulativeLabel}>
              Cumulative Average (All Terms):
            </Text>
            <Text style={styles.cumulativeValue}>
              {report.cumulativeAverage}%
            </Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },
  content: { padding: 16, paddingBottom: 60 },
  childSelector: { marginBottom: 16, maxHeight: 44 },
  childBtn: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20, marginRight: 8,
    backgroundColor: "#fff", borderWidth: 2,
    borderColor: "#ddd",
  },
  childBtnActive: { borderColor: "#8e44ad" },
  childBtnText: {
    fontSize: 13, color: "#7f8c8d", fontWeight: "600",
  },
  childBtnTextActive: { color: "#8e44ad" },
  fetchForm: {
    backgroundColor: "#fff", borderRadius: 16,
    padding: 20, marginBottom: 20, elevation: 2,
  },
  errorBox: {
    backgroundColor: "#fdecea", borderRadius: 8,
    padding: 12, marginBottom: 12,
  },
  errorText: { color: "#c0392b", fontSize: 13 },
  reportHeader: {
    backgroundColor: "#2c3e50", borderRadius: 16,
    padding: 20, alignItems: "center", marginBottom: 16,
  },
  schoolName: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 13, marginBottom: 4,
  },
  reportTitle: {
    color: "#fff", fontSize: 20,
    fontWeight: "800", letterSpacing: 2, marginBottom: 12,
  },
  studentName: {
    color: "#fff", fontSize: 18, fontWeight: "700",
    marginBottom: 4,
  },
  reportMeta: {
    color: "rgba(255,255,255,0.75)", fontSize: 13,
    marginBottom: 4,
  },
  passportId: {
    color: "rgba(255,255,255,0.5)", fontSize: 11,
  },
  summaryRow: {
    flexDirection: "row", backgroundColor: "#fff",
    borderRadius: 12, padding: 16, marginBottom: 16,
    elevation: 2,
  },
  summaryItem: { flex: 1, alignItems: "center" },
  summaryValue: {
    fontSize: 18, fontWeight: "800",
    color: "#2c3e50", marginBottom: 4,
  },
  summaryLabel: { fontSize: 11, color: "#95a5a6" },
  sectionTitle: {
    fontSize: 14, fontWeight: "700", color: "#7f8c8d",
    marginBottom: 10, textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  subjectCard: {
    backgroundColor: "#fff", borderRadius: 12,
    padding: 14, marginBottom: 10,
    flexDirection: "row", elevation: 1,
  },
  subjectLeft: { flex: 1 },
  subjectName: {
    fontSize: 15, fontWeight: "700", color: "#2c3e50",
    marginBottom: 4,
  },
  subjectComponents: { fontSize: 11, color: "#7f8c8d" },
  subjectPosition: {
    fontSize: 11, color: "#bdc3c7", marginTop: 4,
  },
  subjectRight: { alignItems: "flex-end" },
  subjectTotal: {
    fontSize: 24, fontWeight: "800", marginBottom: 2,
  },
  subjectGrade: { fontSize: 16, fontWeight: "700" },
  subjectRemark: { fontSize: 11, color: "#7f8c8d" },
  remarkBox: {
    backgroundColor: "#fff", borderRadius: 12,
    padding: 16, marginBottom: 12, elevation: 1,
    borderLeftWidth: 4, borderLeftColor: "#8e44ad",
  },
  remarkLabel: {
    fontSize: 12, color: "#7f8c8d",
    fontWeight: "600", marginBottom: 6,
  },
  remarkText: {
    fontSize: 14, color: "#2c3e50", lineHeight: 22,
  },
  cumulativeBox: {
    backgroundColor: "#f5eef8", borderRadius: 12,
    padding: 16, flexDirection: "row",
    justifyContent: "space-between", alignItems: "center",
  },
  cumulativeLabel: {
    fontSize: 14, color: "#8e44ad", fontWeight: "600",
  },
  cumulativeValue: {
    fontSize: 24, fontWeight: "800", color: "#8e44ad",
  },
});