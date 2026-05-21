import React, { useState } from "react";
import {
  TouchableOpacity,
  Text,
  Platform,
  ActivityIndicator,
  StyleSheet,
  View,
  Modal,
  Pressable,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";

export default function LogoutButton({
  color = "#fff",
}: {
  color?: string;
}) {

  const { logout } = useAuth();

  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] =
    useState(false);

  const performLogout = async () => {

    try {

      setLoading(true);

      await logout();

    } catch (e) {

      console.log("LOGOUT ERROR:", e);

    } finally {

      setLoading(false);

      setShowModal(false);
    }
  };

  return (
    <>
      {/* LOGOUT BUTTON */}

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setShowModal(true)}
        disabled={loading}
        style={[
          styles.button,
          loading && styles.disabled,
        ]}
      >

        {loading ? (

          <ActivityIndicator
            size="small"
            color={color}
          />

        ) : (

          <View style={styles.content}>

            <Ionicons
              name="log-out-outline"
              size={18}
              color={color}
            />

            <Text
              style={[
                styles.text,
                { color },
              ]}
            >
              Logout
            </Text>

          </View>

        )}

      </TouchableOpacity>

      {/* CUSTOM MODAL */}

      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() =>
          setShowModal(false)
        }
      >

        <View style={styles.overlay}>

          <View style={styles.modalCard}>

            <View style={styles.iconContainer}>
              <Ionicons
                name="log-out-outline"
                size={34}
                color="#e74c3c"
              />
            </View>

            <Text style={styles.title}>
              Logout
            </Text>

            <Text style={styles.message}>
              Are you sure you want to logout?
            </Text>

            <View style={styles.actions}>

              <Pressable
                style={styles.cancelBtn}
                onPress={() =>
                  setShowModal(false)
                }
              >
                <Text style={styles.cancelText}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                style={styles.logoutBtn}
                onPress={performLogout}
              >
                <Text style={styles.logoutText}>
                  Logout
                </Text>
              </Pressable>

            </View>

          </View>

        </View>

      </Modal>
    </>
  );
}

const styles = StyleSheet.create({

  button: {
    marginRight: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    minWidth: 95,
    alignItems: "center",
    justifyContent: "center",
  },

  disabled: {
    opacity: 0.7,
  },

  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  text: {
    fontSize: 14,
    fontWeight: "700",
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  modalCard: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    elevation: 10,

    ...(Platform.OS === "web"
      ? {
          boxShadow:
            "0px 6px 20px rgba(0,0,0,0.2)",
        }
      : {}),
  },

  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#fdecea",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },

  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#2c3e50",
    marginBottom: 8,
  },

  message: {
    fontSize: 15,
    color: "#7f8c8d",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },

  actions: {
    flexDirection: "row",
    width: "100%",
    gap: 12,
  },

  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#ecf0f1",
    alignItems: "center",
  },

  cancelText: {
    color: "#2c3e50",
    fontWeight: "700",
    fontSize: 15,
  },

  logoutBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#e74c3c",
    alignItems: "center",
  },

  logoutText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },

});