import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, RefreshControl
} from "react-native";
import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";
import {
  createScoreConfig, getScoreConfigs
} from "../../api/admin";
import { useAuth } from "../../context/AuthContext";

interface Component {
  name: string;
  maxScore: string;
  displayOrder: number;
}

export default function ScoreConfigScreen() {
  const { user } = useAuth();
  const canModify = user?.role === "SCHOOL_ADMIN" ||
                    user?.role === "SCHOOL_ADMIN_MAKER";

  const [configs, setConfigs]       = useState<any[]>([]);
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showForm, setShowForm]     = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg]     = useState("");

  // Form state
  const [gradeGroup, setGradeGroup]     = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [components, setComponents]     = useState<Component[]>([
    { name: "CA1",  maxScore: "", displayOrder: 1 },
    { name: "CA2",  maxScore: "", displayOrder: 2 },
    { name: "Exam", maxScore: "", displayOrder: 3 },
  ]);

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await getScoreConfigs();
      setConfigs(data);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to load");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const addComponent = () => {
    setComponents(prev => [
      ...prev,
      {
        name: "",
        maxScore: "",
        displayOrder: prev.length + 1
      }
    ]);
  };

  const removeComponent = (index: number) => {
    if (components.length <= 1) {
      Alert.alert("Error", "Must have at least one component");
      return;
    }
    setComponents(prev => prev.filter((_, i) => i !== index));
  };

  const updateComponent = (
    index: number,
    field: "name" | "maxScore",
    value: string
  ) => {
    setComponents(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const getTotal = () =>
    components.reduce(
      (sum, c) => sum + (parseInt(c.maxScore) || 0), 0
    );

  const handleSave = async () => {
    if (!gradeGroup.trim()) {
      setErrorMsg("Grade group is required");
      return;
    }
    if (!academicYear.trim()) {
      setErrorMsg("Academic year is required");
      return;
    }
    for (const c of components) {
      if (!c.name.trim()) {
        setErrorMsg("All component names are required");
        return;
      }
      if (!c.maxScore || parseInt(c.maxScore) <= 0) {
        setErrorMsg("All max scores must be greater than 0");
        return;
      }
    }
    const total = getTotal();
    if (total !== 100) {
      setErrorMsg(
        `Component scores must add up to 100. Current total: ${total}`
      );
      return;
    }

    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      await createScoreConfig({
        gradeGroup: gradeGroup.trim(),
        academicYear: academicYear.trim(),
        components: components.map(c => ({
          name: c.name.trim(),
          maxScore: parseInt(c.maxScore),
          displayOrder: c.displayOrder,
        }))
      });

      setSuccessMsg(
        `✅ Score config saved for ${gradeGroup}!\n` +
        components.map(c =>
          `${c.name}: ${c.maxScore} marks`
        ).join(" + ") + ` = 100`
      );

      // Reset form
      setGradeGroup("");
      setAcademicYear("");
      setComponents([
        { name: "CA1",  maxScore: "", displayOrder: 1 },
        { name: "CA2",  maxScore: "", displayOrder: 2 },
        { name: "Exam", maxScore: "", displayOrder: 3 },
      ]);
      setShowForm(false);
      load();

    } catch (e: any) {
      setErrorMsg(
        e.response?.data?.message ||
        e.message ||
        "Failed to save config"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.flex}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            colors={["#2980b9"]}
          />
        }
      >
        {/* Info box */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>
            ℹ️ About Score Configuration
          </Text>
          <Text style={styles.infoText}>
            Define the score structure for each grade group.
            Components must add up to exactly 100.{"\n\n"}
            Example:{"\n"}
            • Primary: CA(30) + Exam(70) = 100{"\n"}
            • JSS: CA1(20) + CA2(20) + Exam(60) = 100
          </Text>
        </View>

        {successMsg ? (
          <View style={styles.successBox}>
            <Text style={styles.successText}>{successMsg}</Text>
          </View>
        ) : null}

        {/* Existing configs */}
        {configs.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>
              Existing Configurations
            </Text>
            {configs.map((config: any) => (
              <View key={config.id} style={styles.configCard}>
                <View style={styles.configHeader}>
                  <Text style={styles.configGrade}>
                    {config.gradeGroup}
                  </Text>
                  <Text style={styles.configYear}>
                    {config.academicYear}
                  </Text>
                </View>
                <View style={styles.componentRow}>
                  {config.components
                    ?.sort((a: any, b: any) =>
                      a.displayOrder - b.displayOrder)
                    .map((c: any, i: number) => (
                      <View key={i} style={styles.componentChip}>
                        <Text style={styles.componentChipText}>
                          {c.name}: {c.maxScore}
                        </Text>
                      </View>
                    ))
                  }
                  <View style={[styles.componentChip,
                    { backgroundColor: "#27ae60" }]}>
                    <Text style={[styles.componentChipText,
                      { color: "#fff" }]}>
                      = 100
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </>
        )}

        {/* Add new config */}
        {canModify && (
          <>
            <TouchableOpacity
              style={styles.addConfigBtn}
              onPress={() => {
                setShowForm(!showForm);
                setErrorMsg("");
                setSuccessMsg("");
              }}
            >
              <Text style={styles.addConfigBtnText}>
                {showForm
                  ? "▲ Hide Form"
                  : "+ Add Score Configuration"}
              </Text>
            </TouchableOpacity>

            {showForm && (
              <View style={styles.form}>
                <Text style={styles.formTitle}>
                  New Score Configuration
                </Text>

                {errorMsg ? (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorText}>
                      {errorMsg}
                    </Text>
                  </View>
                ) : null}

                <AppInput
                  label="Grade Group"
                  placeholder="e.g. Primary, JSS, SSS, Nursery"
                  value={gradeGroup}
                  onChangeText={setGradeGroup}
                />
                <AppInput
                  label="Academic Year"
                  placeholder="e.g. 2025/2026"
                  value={academicYear}
                  onChangeText={setAcademicYear}
                />

                <Text style={styles.componentsTitle}>
                  Score Components
                </Text>
                <Text style={styles.componentsHint}>
                  Must add up to exactly 100
                </Text>

                {components.map((comp, index) => (
                  <View key={index} style={styles.componentRow2}>
                    <View style={styles.componentNameInput}>
                      <AppInput
                        label={`Component ${index + 1} Name`}
                        placeholder="e.g. CA1, Exam"
                        value={comp.name}
                        onChangeText={v =>
                          updateComponent(index, "name", v)}
                      />
                    </View>
                    <View style={styles.componentScoreInput}>
                      <AppInput
                        label="Max"
                        placeholder="e.g. 40"
                        value={comp.maxScore}
                        onChangeText={v =>
                          updateComponent(index, "maxScore", v)}
                        keyboardType="numeric"
                      />
                    </View>
                    <TouchableOpacity
                      style={styles.removeCompBtn}
                      onPress={() => removeComponent(index)}
                    >
                      <Text style={styles.removeCompBtnText}>
                        ✕
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}

                {/* Running total */}
                <View style={[styles.totalRow,
                  { backgroundColor: getTotal() === 100
                      ? "#eafaf1" : "#fdecea" }]}>
                  <Text style={styles.totalLabel}>
                    Current Total:
                  </Text>
                  <Text style={[styles.totalValue,
                    { color: getTotal() === 100
                        ? "#27ae60" : "#e74c3c" }]}>
                    {getTotal()} / 100
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.addCompBtn}
                  onPress={addComponent}
                >
                  <Text style={styles.addCompBtnText}>
                    + Add Component
                  </Text>
                </TouchableOpacity>

                <AppButton
                  title="Save Configuration"
                  onPress={handleSave}
                  loading={saving}
                  style={{ marginTop: 8 }}
                />
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },
  content: { padding: 20, paddingBottom: 60 },
  infoBox: {
    backgroundColor: "#ebf5fb", borderRadius: 12,
    padding: 16, marginBottom: 20,
    borderLeftWidth: 4, borderLeftColor: "#2980b9",
  },
  infoTitle: {
    fontSize: 14, fontWeight: "700",
    color: "#2c3e50", marginBottom: 8,
  },
  infoText: {
    fontSize: 13, color: "#2c3e50", lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 14, fontWeight: "700", color: "#7f8c8d",
    marginBottom: 12, textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  configCard: {
    backgroundColor: "#fff", borderRadius: 12,
    padding: 16, marginBottom: 12, elevation: 2,
  },
  configHeader: {
    flexDirection: "row", justifyContent: "space-between",
    marginBottom: 12,
  },
  configGrade: {
    fontSize: 16, fontWeight: "700", color: "#2c3e50",
  },
  configYear: { fontSize: 13, color: "#7f8c8d" },
  componentRow: {
    flexDirection: "row", flexWrap: "wrap", gap: 8,
  },
  componentChip: {
    backgroundColor: "#ebf5fb", borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 5,
  },
  componentChipText: {
    fontSize: 12, fontWeight: "600", color: "#2980b9",
  },
  addConfigBtn: {
    backgroundColor: "#2980b9", borderRadius: 12,
    padding: 14, alignItems: "center",
    marginBottom: 16, marginTop: 8,
  },
  addConfigBtnText: {
    color: "#fff", fontWeight: "700", fontSize: 15,
  },
  form: {
    backgroundColor: "#fff", borderRadius: 16,
    padding: 20, elevation: 2,
  },
  formTitle: {
    fontSize: 16, fontWeight: "700",
    color: "#2c3e50", marginBottom: 16,
  },
  componentsTitle: {
    fontSize: 14, fontWeight: "700",
    color: "#2c3e50", marginTop: 8, marginBottom: 4,
  },
  componentsHint: {
    fontSize: 12, color: "#7f8c8d", marginBottom: 12,
  },
  componentRow2: {
    flexDirection: "row", alignItems: "flex-end",
    gap: 8, marginBottom: 4,
  },
  componentNameInput: { flex: 2 },
  componentScoreInput: { flex: 1 },
  removeCompBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "#fdecea",
    justifyContent: "center", alignItems: "center",
    marginBottom: 16,
  },
  removeCompBtnText: {
    color: "#e74c3c", fontWeight: "700", fontSize: 16,
  },
  totalRow: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", padding: 12,
    borderRadius: 10, marginBottom: 12,
  },
  totalLabel: {
    fontSize: 14, fontWeight: "600", color: "#2c3e50",
  },
  totalValue: {
    fontSize: 20, fontWeight: "800",
  },
  addCompBtn: {
    borderWidth: 2, borderColor: "#2980b9",
    borderRadius: 10, padding: 10,
    alignItems: "center", marginBottom: 12,
    borderStyle: "dashed",
  },
  addCompBtnText: {
    color: "#2980b9", fontWeight: "600", fontSize: 14,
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
});