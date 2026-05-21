import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, FlatList
} from "react-native";
import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";
import { getClasses, submitTermPromotion } from "../../api/admin";
import { getStudentsByClass } from "../../api/admin";

export default function TermPromotionScreen() {
  const [classes, setClasses]         = useState<any[]>([]);
  const [fromClass, setFromClass]     = useState<any>(null);
  const [toClass, setToClass]         = useState<any>(null);
  const [students, setStudents]       = useState<any[]>([]);
  const [excluded, setExcluded]       = useState<string[]>([]);
  const [reason, setReason]           = useState("");
  const [loading, setLoading]         = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [saving, setSaving]           = useState(false);
  const [step, setStep]               = useState<1 | 2 | 3>(1);
  const [successMsg, setSuccessMsg]   = useState("");
  const [errorMsg, setErrorMsg]       = useState("");

  useEffect(() => {
    loadClasses();
  }, []);

  const loadClasses = async () => {
    setLoading(true);
    try {
      const data = await getClasses();
      setClasses(data);
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectFrom = async (cls: any) => {
    setFromClass(cls);
    setToClass(null);
    setExcluded([]);
    setLoadingStudents(true);
    try {
      const data = await getStudentsByClass(cls.id);
      setStudents(data);
      setStep(2);
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setLoadingStudents(false);
    }
  };

  const toggleExclude = (studentId: string) => {
    setExcluded(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectTo = (cls: any) => {
    if (cls.id === fromClass?.id) {
      Alert.alert("Error",
        "Source and destination cannot be the same class");
      return;
    }
    setToClass(cls);
    setStep(3);
  };

  const handleSubmit = async () => {
    if (!fromClass || !toClass) {
      setErrorMsg("Select both source and destination class");
      return;
    }

    const promoting = students.length - excluded.length;

    Alert.alert(
      "Confirm Promotion",
      `Promote ${promoting} student(s) from ` +
      `${fromClass.fullName} to ${toClass.fullName}?\n\n` +
      (excluded.length > 0
        ? `${excluded.length} student(s) will be excluded.`
        : "All students will be promoted."),
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Submit",
          onPress: async () => {
            setSaving(true);
            setErrorMsg("");
            try {
              await submitTermPromotion({
                fromClassRoomId: fromClass.id,
                toClassRoomId: toClass.id,
                excludedStudentIds: excluded,
                reason: reason.trim() || undefined,
              });
              setSuccessMsg(
                `✅ Promotion submitted for approval!\n\n` +
                `${promoting} student(s) will move from ` +
                `${fromClass.fullName} → ${toClass.fullName} ` +
                `once a checker approves.`
              );
              // Reset
              setFromClass(null);
              setToClass(null);
              setStudents([]);
              setExcluded([]);
              setReason("");
              setStep(1);
            } catch (e: any) {
              setErrorMsg(
                e.response?.data?.message || e.message
              );
            } finally {
              setSaving(false);
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>
          Loading classes...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      {/* Step indicator */}
      <View style={styles.steps}>
        {[
          { n: 1, label: "From" },
          { n: 2, label: "Exclude" },
          { n: 3, label: "To" },
        ].map(s => (
          <View key={s.n} style={styles.stepItem}>
            <View style={[styles.stepCircle,
              step >= s.n && styles.stepCircleActive]}>
              <Text style={[styles.stepNum,
                step >= s.n && styles.stepNumActive]}>
                {s.n}
              </Text>
            </View>
            <Text style={[styles.stepLabel,
              step >= s.n && styles.stepLabelActive]}>
              {s.label}
            </Text>
          </View>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>

        {successMsg ? (
          <View style={styles.successBox}>
            <Text style={styles.successText}>{successMsg}</Text>
            <TouchableOpacity
              onPress={() => {
                setSuccessMsg("");
                setStep(1);
              }}
            >
              <Text style={styles.resetText}>
                Start another promotion →
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        {!successMsg && (
          <>
            {/* Step 1: Select source class */}
            <Text style={styles.sectionTitle}>
              Step 1: Select Source Class
            </Text>
            <View style={styles.classGrid}>
              {classes.map((cls: any) => (
                <TouchableOpacity
                  key={cls.id}
                  style={[styles.classChip,
                    fromClass?.id === cls.id
                      && styles.classChipSelected]}
                  onPress={() => handleSelectFrom(cls)}
                >
                  <Text style={[styles.classChipText,
                    fromClass?.id === cls.id
                      && styles.classChipTextSelected]}>
                    {cls.fullName}
                  </Text>
                  <Text style={[styles.classChipCount,
                    fromClass?.id === cls.id
                      && { color: "rgba(255,255,255,0.8)" }]}>
                    {cls.studentCount} students
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Step 2: Exclude students */}
            {fromClass && students.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>
                  Step 2: Exclude Students (Optional)
                </Text>
                <Text style={styles.sectionHint}>
                  Tap a student to exclude from promotion.
                  {excluded.length > 0
                    ? ` ${excluded.length} excluded.`
                    : " All will be promoted."}
                </Text>

                {loadingStudents ? (
                  <Text style={styles.loadingText}>
                    Loading students...
                  </Text>
                ) : (
                  students.map((s: any) => (
                    <TouchableOpacity
                      key={s.id}
                      style={[styles.studentRow,
                        excluded.includes(s.id)
                          && styles.studentRowExcluded]}
                      onPress={() => toggleExclude(s.id)}
                    >
                      <View style={[styles.studentDot,
                        { backgroundColor:
                          excluded.includes(s.id)
                            ? "#e74c3c" : "#27ae60" }]}
                      />
                      <View style={styles.studentInfo}>
                        <Text style={styles.studentName}>
                          {s.firstName} {s.lastName}
                        </Text>
                        <Text style={styles.studentPassport}>
                          {s.studentPassportId}
                        </Text>
                      </View>
                      <Text style={[styles.excludeTag,
                        excluded.includes(s.id) && {
                          color: "#e74c3c"
                        }]}>
                        {excluded.includes(s.id)
                          ? "EXCLUDED" : "PROMOTE"}
                      </Text>
                    </TouchableOpacity>
                  ))
                )}
              </>
            )}

            {/* Step 3: Select destination class */}
            {fromClass && (
              <>
                <Text style={styles.sectionTitle}>
                  Step 3: Select Destination Class
                </Text>
                <View style={styles.classGrid}>
                  {classes
                    .filter(c => c.id !== fromClass.id)
                    .map((cls: any) => (
                      <TouchableOpacity
                        key={cls.id}
                        style={[styles.classChip,
                          toClass?.id === cls.id
                            && styles.classChipSelectedGreen]}
                        onPress={() => handleSelectTo(cls)}
                      >
                        <Text style={[styles.classChipText,
                          toClass?.id === cls.id
                            && styles.classChipTextSelected]}>
                          {cls.fullName}
                        </Text>
                        <Text style={[styles.classChipCount,
                          toClass?.id === cls.id
                            && { color: "rgba(255,255,255,0.8)" }]}>
                          {cls.studentCount} students
                        </Text>
                      </TouchableOpacity>
                    ))
                  }
                </View>
              </>
            )}

            {/* Summary and submit */}
            {fromClass && toClass && (
              <>
                <View style={styles.summaryBox}>
                  <Text style={styles.summaryTitle}>
                    Promotion Summary
                  </Text>
                  <View style={styles.summaryRow2}>
                    <Text style={styles.summaryLabel}>From:</Text>
                    <Text style={styles.summaryValue}>
                      {fromClass.fullName}
                    </Text>
                  </View>
                  <View style={styles.summaryRow2}>
                    <Text style={styles.summaryLabel}>To:</Text>
                    <Text style={styles.summaryValue}>
                      {toClass.fullName}
                    </Text>
                  </View>
                  <View style={styles.summaryRow2}>
                    <Text style={styles.summaryLabel}>
                      Promoting:
                    </Text>
                    <Text style={[styles.summaryValue,
                      { color: "#27ae60" }]}>
                      {students.length - excluded.length} students
                    </Text>
                  </View>
                  {excluded.length > 0 && (
                    <View style={styles.summaryRow2}>
                      <Text style={styles.summaryLabel}>
                        Excluded:
                      </Text>
                      <Text style={[styles.summaryValue,
                        { color: "#e74c3c" }]}>
                        {excluded.length} students
                      </Text>
                    </View>
                  )}
                </View>

                <AppInput
                  label="Reason (optional)"
                  placeholder="e.g. End of first term promotion"
                  value={reason}
                  onChangeText={setReason}
                />

                <AppButton
                  title="Submit Promotion for Approval"
                  onPress={handleSubmit}
                  loading={saving}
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
  center: {
    flex: 1, justifyContent: "center", alignItems: "center",
  },
  steps: {
    flexDirection: "row", backgroundColor: "#fff",
    paddingVertical: 16, paddingHorizontal: 24,
    justifyContent: "space-around", elevation: 2,
  },
  stepItem: { alignItems: "center" },
  stepCircle: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: "#ecf0f1",
    justifyContent: "center", alignItems: "center",
    marginBottom: 4,
  },
  stepCircleActive: { backgroundColor: "#2980b9" },
  stepNum: { fontSize: 14, fontWeight: "700", color: "#7f8c8d" },
  stepNumActive: { color: "#fff" },
  stepLabel: { fontSize: 11, color: "#7f8c8d" },
  stepLabelActive: { color: "#2980b9", fontWeight: "600" },
  content: { padding: 20, paddingBottom: 60 },
  sectionTitle: {
    fontSize: 14, fontWeight: "700", color: "#7f8c8d",
    marginBottom: 6, marginTop: 16,
    textTransform: "uppercase", letterSpacing: 0.8,
  },
  sectionHint: {
    fontSize: 12, color: "#7f8c8d",
    marginBottom: 12, lineHeight: 18,
  },
  classGrid: {
    flexDirection: "row", flexWrap: "wrap", gap: 8,
    marginBottom: 8,
  },
  classChip: {
    backgroundColor: "#fff", borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10,
    borderWidth: 2, borderColor: "#ddd",
    minWidth: "45%",
  },
  classChipSelected: {
    borderColor: "#2980b9", backgroundColor: "#2980b9",
  },
  classChipSelectedGreen: {
    borderColor: "#27ae60", backgroundColor: "#27ae60",
  },
  classChipText: {
    fontSize: 14, fontWeight: "700", color: "#2c3e50",
  },
  classChipTextSelected: { color: "#fff" },
  classChipCount: { fontSize: 11, color: "#7f8c8d", marginTop: 2 },
  studentRow: {
    backgroundColor: "#fff", borderRadius: 10,
    padding: 14, marginBottom: 8,
    flexDirection: "row", alignItems: "center",
    elevation: 1, borderWidth: 1, borderColor: "#f0f4f8",
  },
  studentRowExcluded: {
    backgroundColor: "#fdecea", borderColor: "#e74c3c",
  },
  studentDot: {
    width: 10, height: 10, borderRadius: 5, marginRight: 10,
  },
  studentInfo: { flex: 1 },
  studentName: {
    fontSize: 14, fontWeight: "600", color: "#2c3e50",
  },
  studentPassport: { fontSize: 11, color: "#bdc3c7", marginTop: 2 },
  excludeTag: {
    fontSize: 10, fontWeight: "800",
    color: "#27ae60", letterSpacing: 0.5,
  },
  summaryBox: {
    backgroundColor: "#fff", borderRadius: 12,
    padding: 16, marginBottom: 16,
    marginTop: 8, elevation: 2,
  },
  summaryTitle: {
    fontSize: 15, fontWeight: "700",
    color: "#2c3e50", marginBottom: 12,
  },
  summaryRow2: {
    flexDirection: "row", justifyContent: "space-between",
    marginBottom: 8,
  },
  summaryLabel: { fontSize: 13, color: "#7f8c8d" },
  summaryValue: {
    fontSize: 13, fontWeight: "700", color: "#2c3e50",
  },
  successBox: {
    backgroundColor: "#eafaf1", borderRadius: 12,
    padding: 16, marginBottom: 16,
    borderLeftWidth: 4, borderLeftColor: "#27ae60",
  },
  successText: { color: "#1e8449", fontSize: 14, lineHeight: 22 },
  resetText: {
    color: "#2980b9", fontWeight: "600",
    fontSize: 13, marginTop: 10,
  },
  errorBox: {
    backgroundColor: "#fdecea", borderRadius: 12,
    padding: 16, marginBottom: 16,
    borderLeftWidth: 4, borderLeftColor: "#e74c3c",
  },
  errorText: { color: "#c0392b", fontSize: 14 },
  loadingText: {
    textAlign: "center", color: "#7f8c8d",
    marginTop: 20, fontSize: 15,
  },
});