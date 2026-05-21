import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  Alert,
} from "react-native";

import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";

import {
  submitCreateTeacher,
  getClasses,
} from "../../api/admin";

import { Dropdown } from "react-native-element-dropdown";

export default function AddTeacherScreen() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [password, setPassword] = useState("");

  const [classRoomId, setClassRoomId] = useState("");
  const [classes, setClasses] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    loadClasses();
  }, []);

  const loadClasses = async () => {
    try {
      const data = await getClasses();

      const formatted = data.map((c: any) => ({
        label:
          c.fullName ||
          c.className ||
          `${c.grade || ""} ${c.section || ""}`.trim() ||
          "Unnamed Class",
        value: c.id,
      }));

      setClasses(formatted);
    } catch (e) {
      console.log("CLASS LOAD ERROR:", e);
    }
  };

  const handleSubmit = async () => {
    if (!firstName || !lastName || !email || !phone || !password) {
      setErrorMsg("First name, last name, email, phone and password are required");
      Alert.alert("Validation Error", "Fill required fields");
      return;
    }

    try {
      setLoading(true);
      setErrorMsg("");
      setSuccessMsg("");

      const payload = {
        firstName,
        lastName,
        email,
        phoneNumber: phone,
        subject,
        classRoomId, // ✅ IMPORTANT FIX
        password,
      };

      console.log("TEACHER PAYLOAD:", payload);

      const result = await submitCreateTeacher(payload);

      setSuccessMsg("Teacher submitted for approval");

      Alert.alert("Success", "Teacher submitted successfully");

      // reset form
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setClassRoomId("");
      setPassword("");
    } catch (e: any) {
      console.log("TEACHER ERROR:", e?.response?.data || e);

      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Failed to submit teacher";

      setErrorMsg(msg);

      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>

      <Text style={styles.title}>Add Teacher</Text>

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

      <AppInput
        label="First Name *"
        placeholder="e.g. John"
        value={firstName}
        onChangeText={setFirstName}
      />

      <AppInput
        label="Last Name *"
        placeholder="e.g. Doe"
        value={lastName}
        onChangeText={setLastName}
      />

      <AppInput
        label="Email *"
        placeholder="teacher@school.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />

      <AppInput
        label="Phone Number *"
        placeholder="08012345678"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />

      <AppInput
        label="Subject"
        placeholder="e.g. Mathematics"
        value={subject}
        onChangeText={setSubject}
      />

      {/* CLASS DROPDOWN */}
      <Text style={styles.label}>Assign Class (optional)</Text>

      <Dropdown
        style={styles.dropdown}
        data={classes}
        labelField="label"
        valueField="value"
        placeholder="Select Class"
        value={classRoomId}
        onChange={(item) => setClassRoomId(item.value)}
      />

      <AppInput
        label="Password *"
        placeholder="Temporary password"
        value={password}
        onChangeText={setPassword}
        isPassword
      />

      <AppButton
        title={loading ? "Submitting..." : "Submit for Approval"}
        onPress={handleSubmit}
        loading={loading}
      />

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: "#f0f4f8",
    flexGrow: 1,
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
    color: "#2c3e50",
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    color: "#2c3e50",
  },

  dropdown: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 50,
    marginBottom: 16,
  },

  successBox: {
    backgroundColor: "#eafaf1",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },

  successText: {
    color: "#1e8449",
  },

  errorBox: {
    backgroundColor: "#fdecea",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },

  errorText: {
    color: "#c0392b",
  },
});