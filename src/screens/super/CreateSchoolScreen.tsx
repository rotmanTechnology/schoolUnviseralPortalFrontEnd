import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity
} from "react-native";
import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";
import {
  createSchool,
  createSchoolAdmin,
  getAdminsBySchool,
} from "../../api/superAdmin";

export default function CreateSchoolScreen({
  route, navigation
}: any) {
  const existingSchoolId = route?.params?.schoolId || "";

  const [tab, setTab] = useState<"school" | "admin">(
    existingSchoolId ? "admin" : "school"
  );

  // School form
  const [name, setName]       = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone]     = useState("");
  const [email, setEmail]     = useState("");
  const [lga, setLga]         = useState("");
  const [state, setState]     = useState("");

  // Admin form
  const [adminEmail, setAdminEmail]       = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [schoolId, setSchoolId]           = useState(existingSchoolId);
  const [schoolName, setSchoolName]       = useState("");

  // UI state
  const [loading, setLoading]       = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg]     = useState("");

  const clearMessages = () => {
    setSuccessMsg("");
    setErrorMsg("");
  };

  const handleCreateSchool = async () => {
    if (!name || !address || !phone ||
        !email || !lga || !state) {
      setErrorMsg("All fields are required");
      setSuccessMsg("");
      return;
    }

    setLoading(true);
    clearMessages();

    try {
      const result = await createSchool({
        name, address, phone, email, lga, state
      });

      setSchoolId(result.id);
      setSchoolName(result.name);

      setSuccessMsg(
        `✅ "${result.name}" created successfully!\n\n` +
        `Now go to the "Add Admin" tab to assign a ` +
        `School Admin who will then create their own ` +
        `Maker and Checker staff.`
      );

      // Clear form fields
      setName(""); setAddress(""); setPhone("");
      setEmail(""); setLga(""); setState("");

    } catch (e: any) {
      setErrorMsg(
        e.response?.data?.message ||
        e.message ||
        "Failed to create school."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAdmin = async () => {
    if (!adminEmail || !adminPassword) {
      setErrorMsg("Email and password are required");
      return;
    }
    if (!schoolId) {
      setErrorMsg(
        "No school linked. Create a school first."
      );
      return;
    }
    if (adminPassword.length < 8) {
      setErrorMsg("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    clearMessages();

    try {
      await createSchoolAdmin({
        email: adminEmail,
        password: adminPassword,
        schoolId,
      });

      setSuccessMsg(
        `✅ School Admin created!\n\n` +
        `📧 Verification email sent to ${adminEmail}\n\n` +
        `Next steps for this admin:\n` +
        `1. Verify their email\n` +
        `2. Login to SchoolPortal\n` +
        `3. Create a Maker staff member\n` +
        `4. Create a Checker staff member`
      );

      setAdminEmail("");
      setAdminPassword("");

    } catch (e: any) {
      setErrorMsg(
        e.response?.data?.message ||
        e.message ||
        "Failed to create admin."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.flex}>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab,
            tab === "school" && styles.activeTab]}
          onPress={() => { setTab("school"); clearMessages(); }}
        >
          <Text style={[styles.tabText,
            tab === "school" && styles.activeTabText]}>
            🏫 Create School
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab,
            tab === "admin" && styles.activeTab]}
          onPress={() => { setTab("admin"); clearMessages(); }}
        >
          <Text style={[styles.tabText,
            tab === "admin" && styles.activeTabText]}>
            👤 Add School Admin
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>

        {/* Success */}
        {successMsg ? (
          <View style={styles.successBox}>
            <Text style={styles.successText}>
              {successMsg}
            </Text>
            {tab === "school" && schoolId && (
              <TouchableOpacity
                style={styles.switchBtn}
                onPress={() => {
                  setTab("admin");
                  clearMessages();
                }}
              >
                <Text style={styles.switchBtnText}>
                  → Add School Admin Now
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : null}

        {/* Error */}
        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        {/* ── SCHOOL FORM ─────────────────────────────── */}
        {tab === "school" && (
          <>
            <Text style={styles.sectionTitle}>
              Register New School
            </Text>
            <AppInput
              label="School Name"
              placeholder="e.g. Greenfield Academy"
              value={name}
              onChangeText={setName}
            />
            <AppInput
              label="Address"
              placeholder="Full school address"
              value={address}
              onChangeText={setAddress}
            />
            <AppInput
              label="Phone Number"
              placeholder="e.g. 08012345678"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
            <AppInput
              label="Email Address"
              placeholder="school@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />
            <AppInput
              label="LGA"
              placeholder="e.g. Ibadan North"
              value={lga}
              onChangeText={setLga}
            />
            <AppInput
              label="State"
              placeholder="e.g. Oyo"
              value={state}
              onChangeText={setState}
            />
            <AppButton
              title="Create School"
              onPress={handleCreateSchool}
              loading={loading}
            />
            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() => navigation.navigate("Schools")}
            >
              <Text style={styles.linkBtnText}>
                View All Schools →
              </Text>
            </TouchableOpacity>
          </>
        )}

        {/* ── ADMIN FORM ──────────────────────────────── */}
        {tab === "admin" && (
          <>
            <Text style={styles.sectionTitle}>
              Assign School Admin
            </Text>

            {/* Role explanation */}
            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>
                ℹ️ How roles work
              </Text>
              <Text style={styles.infoText}>
                You are creating a <Text style={styles.bold}>
                School Admin</Text> — the main administrator
                for this school.{"\n\n"}
                After logging in, the School Admin will
                create their own:{"\n"}
                • <Text style={styles.bold}>Maker</Text>
                {" "}— submits class/student/teacher changes{"\n"}
                • <Text style={styles.bold}>Checker</Text>
                {" "}— approves or rejects those changes
              </Text>
            </View>

            {/* Show linked school */}
            {schoolId ? (
              <View style={styles.schoolIdBox}>
                <Text style={styles.schoolIdLabel}>
                  Creating admin for:
                </Text>
                <Text style={styles.schoolIdValue}>
                  {schoolName || schoolId}
                </Text>
              </View>
            ) : (
              <View style={styles.warningBox}>
                <Text style={styles.warningText}>
                  ⚠️ No school linked. Create a school
                  first or paste a School ID below.
                </Text>
                <AppInput
                  label="School ID"
                  placeholder="Paste school ID here"
                  value={schoolId}
                  onChangeText={setSchoolId}
                />
              </View>
            )}

            <AppInput
              label="Admin Email"
              placeholder="admin@school.com"
              value={adminEmail}
              onChangeText={setAdminEmail}
              keyboardType="email-address"
            />
            <AppInput
              label="Temporary Password"
              placeholder="Min 8 characters"
              value={adminPassword}
              onChangeText={setAdminPassword}
              isPassword
            />

            <AppButton
              title="Create School Admin"
              onPress={handleCreateAdmin}
              loading={loading}
              disabled={!schoolId}
            />

            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() => navigation.navigate("Schools")}
            >
              <Text style={styles.linkBtnText}>
                ← Back to Schools List
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },
  tabs: {
    flexDirection: "row",
    backgroundColor: "#fff", elevation: 2,
  },
  tab: {
    flex: 1, paddingVertical: 14,
    alignItems: "center",
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  activeTab: { borderBottomColor: "#2980b9" },
  tabText: {
    fontSize: 14, fontWeight: "600", color: "#7f8c8d",
  },
  activeTabText: { color: "#2980b9" },
  content: { padding: 20, paddingBottom: 60 },
  sectionTitle: {
    fontSize: 18, fontWeight: "700",
    color: "#2c3e50", marginBottom: 20,
  },
  successBox: {
    backgroundColor: "#eafaf1", borderRadius: 12,
    padding: 16, marginBottom: 20,
    borderLeftWidth: 4, borderLeftColor: "#27ae60",
  },
  successText: {
    color: "#1e8449", fontSize: 14, lineHeight: 22,
  },
  switchBtn: {
    marginTop: 12, backgroundColor: "#27ae60",
    borderRadius: 8, padding: 10, alignItems: "center",
  },
  switchBtnText: {
    color: "#fff", fontWeight: "700", fontSize: 14,
  },
  errorBox: {
    backgroundColor: "#fdecea", borderRadius: 12,
    padding: 16, marginBottom: 20,
    borderLeftWidth: 4, borderLeftColor: "#e74c3c",
  },
  errorText: {
    color: "#c0392b", fontSize: 14, lineHeight: 22,
  },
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
  bold: { fontWeight: "700" },
  schoolIdBox: {
    backgroundColor: "#ebf5fb", borderRadius: 10,
    padding: 14, marginBottom: 16,
  },
  schoolIdLabel: {
    fontSize: 12, color: "#7f8c8d", marginBottom: 4,
  },
  schoolIdValue: {
    fontSize: 14, color: "#2c3e50", fontWeight: "700",
  },
  warningBox: {
    backgroundColor: "#fef9e7", borderRadius: 10,
    padding: 14, marginBottom: 16,
  },
  warningText: {
    color: "#e67e22", fontSize: 13,
    lineHeight: 20, marginBottom: 10,
  },
  linkBtn: {
    marginTop: 16, alignItems: "center",
    paddingVertical: 12,
  },
  linkBtnText: {
    color: "#2980b9", fontSize: 14, fontWeight: "600",
  },
});