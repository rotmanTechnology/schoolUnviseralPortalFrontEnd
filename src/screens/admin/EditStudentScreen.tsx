// src/screens/admin/EditStudentScreen.tsx

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from "react-native";

import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";

import DateTimePicker from "@react-native-community/datetimepicker";
import { Dropdown } from "react-native-element-dropdown";

import {
  getClasses,
  updateStudent,
} from "../../api/admin";

export default function EditStudentScreen({
  route,
  navigation,
}: any) {

  // ✅ prevent undefined crash
  const student = route?.params?.student || {};

  const [firstName, setFirstName] =
    useState(student?.firstName || "");

  const [lastName, setLastName] =
    useState(student?.lastName || "");

  const [middleName, setMiddleName] =
    useState(student?.middleName || "");

  const [dob, setDob] =
    useState(student?.dateOfBirth || "");

  const [gender, setGender] =
    useState<"MALE" | "FEMALE">(
      student?.gender || "MALE"
    );

  // ✅ important fix
  const [classRoomId, setClassRoomId] =
    useState(
      student?.classRoomId ||
      student?.classRoom?.id ||
      ""
    );

  const [address, setAddress] =
    useState(student?.address || "");

  const [parentPhone, setParentPhone] =
    useState(student?.parentPhoneNumber || "");

  const [bloodGroup, setBloodGroup] =
    useState(student?.bloodGroup || "");

  const [loading, setLoading] =
    useState(false);

  const [showDate, setShowDate] =
    useState(false);

  const [classes, setClasses] =
    useState<any[]>([]);

  useEffect(() => {
    loadClasses();
  }, []);

  const loadClasses = async () => {
    try {

      const data = await getClasses();

      console.log("CLASSES:", data);

      setClasses(
        data.map((c: any) => ({
          // ✅ handles all possible backend structures
          label:
            c.name ||
            c.className ||
            `${c.grade || ""} ${c.section || ""}`.trim() ||
            "Unnamed Class",

          value: c.id,
        }))
      );

    } catch (e) {
      console.log("LOAD CLASS ERROR:", e);
    }
  };

  const handleUpdate = async () => {

    if (
      !firstName ||
      !lastName ||
      !dob ||
      !classRoomId
    ) {
      Alert.alert(
        "Validation",
        "Please fill all required fields"
      );
      return;
    }

    try {

      setLoading(true);

      await updateStudent(student.id, {
        firstName,
        lastName,
        middleName,
        gender,
        dateOfBirth: dob,
        classRoomId,
        address,
        parentPhoneNumber: parentPhone,
        bloodGroup,
      });

      Alert.alert(
        "Success",
        "Student updated successfully"
      );

      navigation.goBack();

    } catch (e: any) {

      console.log("UPDATE ERROR:", e?.response?.data || e);

      Alert.alert(
        "Error",
        e?.response?.data?.message ||
        e.message ||
        "Failed to update student"
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.content}
    >

      <Text style={styles.title}>
        Edit Student
      </Text>

      <AppInput
        label="First Name *"
        placeholder="First Name"
        value={firstName}
        onChangeText={setFirstName}
      />

      <AppInput
        label="Last Name *"
        placeholder="Last Name"
        value={lastName}
        onChangeText={setLastName}
      />

      <AppInput
        label="Middle Name"
        placeholder="Middle Name"
        value={middleName}
        onChangeText={setMiddleName}
      />

      {/* DATE */}

      <Text style={styles.label}>
        Date of Birth *
      </Text>

      {/* ✅ WEB CALENDAR */}
      {Platform.OS === "web" ? (

        <input
          type="date"
          value={dob}
          onChange={(e: any) =>
            setDob(e.target.value)
          }
          style={{
            width: "100%",
            padding: 14,
            borderRadius: 10,
            border: "1px solid #ddd",
            marginBottom: 16,
            fontSize: 14,
          }}
        />

      ) : (

        <>
          <TouchableOpacity
            style={styles.dateBtn}
            onPress={() => setShowDate(true)}
          >
            <Text style={styles.dateText}>
              {dob || "Select Date"}
            </Text>
          </TouchableOpacity>

          {showDate && (
            <DateTimePicker
              value={
                dob
                  ? new Date(dob)
                  : new Date()
              }
              mode="date"
              display="default"
              maximumDate={new Date()}
              onChange={(
                event,
                selectedDate
              ) => {

                setShowDate(false);

                if (selectedDate) {

                  const formatted =
                    selectedDate
                      .toISOString()
                      .split("T")[0];

                  setDob(formatted);
                }
              }}
            />
          )}
        </>

      )}

      {/* GENDER */}

      <Text style={styles.label}>
        Gender *
      </Text>

      <View style={styles.genderRow}>

        <TouchableOpacity
          style={[
            styles.genderBtn,
            gender === "MALE" &&
            styles.genderActive
          ]}
          onPress={() =>
            setGender("MALE")
          }
        >
          <Text
            style={[
              styles.genderText,
              gender === "MALE" &&
              styles.genderActiveText
            ]}
          >
            Male
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.genderBtn,
            gender === "FEMALE" &&
            styles.genderActive
          ]}
          onPress={() =>
            setGender("FEMALE")
          }
        >
          <Text
            style={[
              styles.genderText,
              gender === "FEMALE" &&
              styles.genderActiveText
            ]}
          >
            Female
          </Text>
        </TouchableOpacity>

      </View>

      {/* CLASS */}

      <Text style={styles.label}>
        Class *
      </Text>

      <Dropdown
        style={styles.dropdown}
        data={classes}
        labelField="label"
        valueField="value"
        placeholder="Select Class"
        search
        value={classRoomId}
        onChange={(item) => {
          setClassRoomId(item.value);
        }}
      />

      <AppInput
        label="Address"
        placeholder="Address"
        value={address}
        onChangeText={setAddress}
      />

      <AppInput
        label="Parent Phone"
        placeholder="080..."
        value={parentPhone}
        onChangeText={setParentPhone}
        keyboardType="phone-pad"
      />

      <AppInput
        label="Blood Group"
        placeholder="O+"
        value={bloodGroup}
        onChangeText={setBloodGroup}
      />

      <AppButton
        title="Update Student"
        onPress={handleUpdate}
        loading={loading}
      />

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  content: {
    padding: 20,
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

  dateBtn: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
  },

  dateText: {
    color: "#2c3e50",
    fontSize: 14,
  },

  genderRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },

  genderBtn: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
  },

  genderActive: {
    borderColor: "#2980b9",
    backgroundColor: "#ebf5fb",
  },

  genderText: {
    color: "#7f8c8d",
    fontWeight: "600",
  },

  genderActiveText: {
    color: "#2980b9",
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

});