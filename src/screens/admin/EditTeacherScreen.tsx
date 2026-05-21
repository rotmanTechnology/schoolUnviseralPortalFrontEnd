import React, { useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert
} from "react-native";

import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";

import {
  updateTeacher
} from "../../api/admin";

export default function EditTeacherScreen({
  route,
  navigation
}: any) {

  const { teacher } = route.params;

  const [firstName, setFirstName] =
    useState(teacher.firstName || "");

  const [lastName, setLastName] =
    useState(teacher.lastName || "");

  const [email, setEmail] =
    useState(teacher.email || "");

  const [phone, setPhone] =
    useState(teacher.phoneNumber || "");

  const [subject, setSubject] =
    useState(teacher.subject || "");

  const [loading, setLoading] =
    useState(false);

  const handleUpdate = async () => {

    try {

      setLoading(true);

      await updateTeacher(
        teacher.id,
        {
          firstName,
          lastName,
          email,
          phoneNumber: phone,
          subject,
        }
      );

      Alert.alert(
        "Success",
        "Teacher updated successfully"
      );

      navigation.goBack();

    } catch (e: any) {

      console.log(e);

      Alert.alert(
        "Error",
        e?.response?.data?.message ||
        e.message
      );

    } finally {
      setLoading(false);
    }
  };

  return (

    <ScrollView
      contentContainerStyle={styles.container}
    >

      <Text style={styles.title}>
        Edit Teacher
      </Text>

      <AppInput
        label="First Name"
        placeholder="First Name"
        value={firstName}
        onChangeText={setFirstName}
      />

      <AppInput
        label="Last Name"
        placeholder="Last Name"
        value={lastName}
        onChangeText={setLastName}
      />

      <AppInput
        label="Email"
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
      />

      <AppInput
        label="Phone Number"
        placeholder="Phone"
        value={phone}
        onChangeText={setPhone}
      />

      <AppInput
        label="Subject"
        placeholder="Subject"
        value={subject}
        onChangeText={setSubject}
      />

      <AppButton
        title="Update Teacher"
        onPress={handleUpdate}
        loading={loading}
      />

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    padding: 20,
    backgroundColor: "#f0f4f8",
    flexGrow: 1,
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#2c3e50",
    marginBottom: 20,
  },

});