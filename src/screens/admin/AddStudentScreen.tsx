import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  TouchableOpacity,
  Alert,
  Platform,
  Image,
} from "react-native";

import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";

import {
  submitCreateStudent,
  getClasses,
} from "../../api/admin";

import DateTimePicker from "@react-native-community/datetimepicker";
import { Dropdown } from "react-native-element-dropdown";

import * as ImagePicker from "expo-image-picker";

export default function AddStudentScreen() {

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [middleName, setMiddleName] = useState("");

  const [dob, setDob] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());

  const [gender, setGender] =
    useState<"MALE" | "FEMALE">("MALE");

  const [classRoomId, setClassRoomId] =
    useState<string | null>(null);

  const [address, setAddress] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");

  const [loading, setLoading] = useState(false);
  const [showDate, setShowDate] = useState(false);

  const [classes, setClasses] = useState<any[]>([]);

  // ── PROFILE IMAGE ───────────────────────────
  const [profileImage, setProfileImage] =
    useState<string | null>(null);

  useEffect(() => {
    loadClasses();
  }, []);

  // ── LOAD CLASSES ────────────────────────────
  const loadClasses = async () => {
    try {
      const data = await getClasses();

      const formatted = data.map((c: any) => ({
        label:
          c.fullName ||
          `${c.grade || ""} ${c.section || ""}`.trim() ||
          "Unnamed Class",

        value: c.id,
      }));

      setClasses(formatted);

    } catch (e) {
      console.log("CLASS LOAD ERROR:", e);
    }
  };

  // ── PICK IMAGE ──────────────────────────────
  const pickImage = async () => {

    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission required",
        "Please allow gallery access"
      );
      return;
    }

    const result =
      await ImagePicker.launchImageLibraryAsync({
        mediaTypes:
          ImagePicker.MediaTypeOptions.Images,

        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  // ── SUBMIT ──────────────────────────────────
  const handleSubmit = async () => {

    if (
      !firstName ||
      !lastName ||
      !dob ||
      !classRoomId
    ) {
      Alert.alert(
        "Error",
        "Fill all required fields"
      );
      return;
    }

    try {

      setLoading(true);

      const formData = new FormData();

      formData.append("firstName", firstName);
      formData.append("lastName", lastName);
      formData.append("middleName", middleName);
      formData.append("dateOfBirth", dob);
      formData.append("gender", gender);
      formData.append("classRoomId", classRoomId);
      formData.append("address", address);
      formData.append(
        "parentPhoneNumber",
        parentPhone
      );
      formData.append("bloodGroup", bloodGroup);

      // ── IMAGE ───────────────────────────────
      if (profileImage) {

        formData.append("photo", {
          uri: profileImage,
          name: "student.jpg",
          type: "image/jpeg",
        } as any);
      }

      await submitCreateStudent(formData);

      Alert.alert(
        "Success",
        "Student submitted successfully"
      );

      // RESET
      setFirstName("");
      setLastName("");
      setMiddleName("");

      setDob("");
      setClassRoomId(null);

      setAddress("");
      setParentPhone("");
      setBloodGroup("");

      setProfileImage(null);

    } catch (e: any) {

      Alert.alert(
        "Error",
        e?.message || "Failed"
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>

      <Text style={styles.title}>
        Add Student
      </Text>

      {/* ── PHOTO ───────────────────────────── */}
      <View style={styles.photoContainer}>

        <TouchableOpacity
          style={styles.photoBtn}
          onPress={pickImage}
        >

          {profileImage ? (
            <Image
              source={{ uri: profileImage }}
              style={styles.photo}
            />
          ) : (
            <Text style={styles.photoText}>
              Upload Photo
            </Text>
          )}

        </TouchableOpacity>

      </View>

      {/* ── INPUTS ──────────────────────────── */}
      <AppInput
        label="First Name *"
        value={firstName}
        onChangeText={setFirstName}
      />

      <AppInput
        label="Last Name *"
        value={lastName}
        onChangeText={setLastName}
      />

      <AppInput
        label="Middle Name"
        value={middleName}
        onChangeText={setMiddleName}
      />

      {/* ── DOB ─────────────────────────────── */}
      <Text style={styles.label}>
        Date of Birth *
      </Text>

      {Platform.OS === "web" ? (

        <input
          type="date"
          value={dob}
          onChange={(e: any) =>
            setDob(e.target.value)
          }
          style={{
            width: "100%",
            padding: 12,
            marginBottom: 16,
            borderRadius: 8,
            border: "1px solid #ccc",
          }}
        />

      ) : (

        <>
          <TouchableOpacity
            style={styles.dateBtn}
            onPress={() => setShowDate(true)}
          >
            <Text>
              {dob || "Select Date"}
            </Text>
          </TouchableOpacity>

          {showDate && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              onChange={(e, date) => {

                setShowDate(false);

                if (date) {
                  setSelectedDate(date);

                  setDob(
                    date
                      .toISOString()
                      .split("T")[0]
                  );
                }
              }}
            />
          )}
        </>
      )}

      {/* ── GENDER ─────────────────────────── */}
      <Text style={styles.label}>
        Gender *
      </Text>

      <View style={styles.genderContainer}>

        <TouchableOpacity
          style={[
            styles.genderBtn,
            gender === "MALE" &&
            styles.genderSelected,
          ]}
          onPress={() => setGender("MALE")}
        >
          <Text>Male</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.genderBtn,
            gender === "FEMALE" &&
            styles.genderSelected,
          ]}
          onPress={() => setGender("FEMALE")}
        >
          <Text>Female</Text>
        </TouchableOpacity>

      </View>

      {/* ── CLASS ───────────────────────────── */}
      <Text style={styles.label}>
        Class *
      </Text>

      <Dropdown
        style={styles.dropdown}
        containerStyle={styles.dropdownContainer}
        data={classes}
        labelField="label"
        valueField="value"
        placeholder="Select Class"
        value={classRoomId}
        onChange={(item) =>
          setClassRoomId(item.value)
        }
      />

      {/* ── OTHER INPUTS ───────────────────── */}
      <AppInput
        label="Address"
        value={address}
        onChangeText={setAddress}
      />

      <AppInput
        label="Parent Phone"
        value={parentPhone}
        onChangeText={setParentPhone}
      />

      <AppInput
        label="Blood Group"
        value={bloodGroup}
        onChangeText={setBloodGroup}
      />

      {/* ── BUTTON ─────────────────────────── */}
      <AppButton
        title={
          loading
            ? "Submitting..."
            : "Submit"
        }
        onPress={handleSubmit}
      />

    </ScrollView>
  );
}

// ── STYLES ───────────────────────────────────
const styles = StyleSheet.create({

  content: {
    padding: 20,
    backgroundColor: "#f5f7fb",
    paddingBottom: 40,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 20,
    color: "#2c3e50",
  },

  // PHOTO
  photoContainer: {
    alignItems: "center",
    marginBottom: 24,
  },

  photoBtn: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "#ecf0f1",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#dfe6e9",
  },

  photo: {
    width: "100%",
    height: "100%",
  },

  photoText: {
    color: "#7f8c8d",
    fontWeight: "600",
  },

  label: {
    marginTop: 10,
    marginBottom: 6,
    fontWeight: "600",
    color: "#34495e",
  },

  dateBtn: {
    padding: 14,
    borderWidth: 1,
    borderColor: "#dfe6e9",
    marginBottom: 14,
    borderRadius: 10,
    backgroundColor: "#fff",
  },

  genderContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },

  genderBtn: {
    flex: 1,
    padding: 14,
    borderWidth: 1,
    borderColor: "#dfe6e9",
    borderRadius: 10,
    alignItems: "center",
    backgroundColor: "#fff",
  },

  genderSelected: {
    backgroundColor: "#d6eaf8",
    borderColor: "#2980b9",
  },

  dropdown: {
    height: 52,
    borderWidth: 1,
    borderColor: "#dfe6e9",
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: "#fff",
    marginBottom: 14,
  },

  dropdownContainer: {
    borderRadius: 10,
  },

});