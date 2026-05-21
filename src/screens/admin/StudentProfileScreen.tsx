import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";

import * as ImagePicker from "expo-image-picker";
import apiClient from "../../api/client";
import { uploadStudentImage } from "../../api/admin";

export default function StudentProfileScreen({ route }: any) {
  const { studentId } = route.params;

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "behaviour" | "fees">("overview");

  const loadProfile = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await apiClient.get(`/api/admin/students/${studentId}/profile`);
      setProfile(res.data);
    } catch (e: any) {
      console.log("PROFILE ERROR:", e?.response?.data || e);
      Alert.alert("Error", e?.response?.data?.message || "Failed to load profile");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadProfile(); }, []);

  const handleUploadImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission required", "Please allow gallery access");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (result.canceled) return;

      setUploading(true);

      const image = result.assets[0];
      const response = await uploadStudentImage(studentId, image);

      console.log("UPLOAD RESPONSE:", response);

      Alert.alert("Success ✅", "Profile photo updated");
      await loadProfile();

    } catch (e: any) {
      console.log("UPLOAD ERROR:", e?.response?.data || e);
      Alert.alert("Upload Failed", e?.response?.data?.message || "Something went wrong");
    } finally {
      setUploading(false);
    }
  };

  const ratingColor = (rating: string) => {
    if (rating === "EXCELLENT") return "#27ae60";
    if (rating === "GOOD") return "#2980b9";
    if (rating === "FAIR") return "#e67e22";
    return "#e74c3c";
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2980b9" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Profile not found</Text>
      </View>
    );
  }

  const renderOverview = () => (
    <View>
      <Text style={styles.sectionTitle}>Personal Details</Text>
      <View style={styles.card}>
        {[
          { label: "Full Name", value: profile.fullName },
          { label: "Gender", value: profile.gender },
          { label: "Date of Birth", value: profile.dateOfBirth },
          { label: "Blood Group", value: profile.bloodGroup || "N/A" },
          { label: "Address", value: profile.address || "N/A" },
          { label: "Parent Phone", value: profile.parentPhoneNumber || "N/A" },
          { label: "Medical Notes", value: profile.medicalNotes || "None" },
        ].map((item) => (
          <View key={item.label} style={styles.detailRow}>
            <Text style={styles.detailLabel}>{item.label}</Text>
            <Text style={styles.detailValue}>{item.value}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Academic Info</Text>
      <View style={styles.card}>
        {[
          { label: "Class", value: profile.currentClass || "N/A" },
          { label: "School", value: profile.schoolName || "N/A" },
          { label: "Academic Year", value: profile.academicYear || "N/A" },
          { label: "Cumulative Average", value: profile.cumulativeAverage != null ? `${profile.cumulativeAverage}%` : "N/A" },
          { label: "Status", value: profile.status },
          { label: "Passport ID", value: profile.studentPassportId },
        ].map((item) => (
          <View key={item.label} style={styles.detailRow}>
            <Text style={styles.detailLabel}>{item.label}</Text>
            <Text style={styles.detailValue}>{item.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const renderBehaviour = () => {
    const records: any[] = profile.behaviourRecords || [];
    if (records.length === 0) {
      return (
        <View style={styles.emptyTab}>
          <Text style={styles.emptyTabText}>No behaviour records yet</Text>
        </View>
      );
    }
    return (
      <View>
        {records.map((rec: any, i: number) => (
          <View key={i} style={styles.card}>
            <View style={styles.behaviourHeader}>
              <Text style={styles.behaviourDate}>
                {rec.recordDate || rec.createdAt?.split("T")[0]}
              </Text>
              <View style={[styles.ratingBadge, { backgroundColor: ratingColor(rec.behaviourRating) }]}>
                <Text style={styles.ratingText}>{rec.behaviourRating}</Text>
              </View>
            </View>
            {[
              { label: "Attentiveness", value: rec.attentiveness },
              { label: "Punctuality", value: rec.punctuality },
              { label: "Respect", value: rec.respect },
              { label: "Teamwork", value: rec.teamwork },
              { label: "Leadership", value: rec.leadership },
            ].map((item) => (
              <View key={item.label} style={styles.detailRow}>
                <Text style={styles.detailLabel}>{item.label}</Text>
                <Text style={[styles.detailValue, { color: ratingColor(item.value) }]}>
                  {item.value || "N/A"}
                </Text>
              </View>
            ))}
            {rec.teacherComment ? (
              <View style={styles.commentBox}>
                <Text style={styles.commentLabel}>Teacher's Comment</Text>
                <Text style={styles.commentText}>{rec.teacherComment}</Text>
              </View>
            ) : null}
          </View>
        ))}
      </View>
    );
  };

  const renderFees = () => {
    const fees: any[] = profile.feePayments || [];
    if (fees.length === 0) {
      return (
        <View style={styles.emptyTab}>
          <Text style={styles.emptyTabText}>No fee records yet</Text>
        </View>
      );
    }
    return (
      <View>
        {fees.map((fee: any, i: number) => (
          <View key={i} style={styles.card}>
            <View style={styles.feeHeader}>
              <Text style={styles.feeAmount}>
                ₦{Number(fee.totalAmount).toLocaleString()}
              </Text>
              <View style={[styles.feeBadge, {
                backgroundColor:
                  fee.status === "PAID" ? "#27ae60" :
                  fee.status === "PARTIAL" ? "#e67e22" : "#e74c3c",
              }]}>
                <Text style={styles.feeBadgeText}>{fee.status}</Text>
              </View>
            </View>
            {[
              { label: "Amount Paid", value: `₦${Number(fee.amountPaid).toLocaleString()}` },
              { label: "Balance", value: `₦${(Number(fee.totalAmount) - Number(fee.amountPaid)).toLocaleString()}` },
              { label: "Last Payment", value: fee.lastPaymentDate ? fee.lastPaymentDate.split("T")[0] : "N/A" },
            ].map((item) => (
              <View key={item.label} style={styles.detailRow}>
                <Text style={styles.detailLabel}>{item.label}</Text>
                <Text style={styles.detailValue}>{item.value}</Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.flex}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadProfile(true)}
            colors={["#2980b9"]}
          />
        }
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleUploadImage} disabled={uploading}>
            {uploading ? (
              <View style={styles.avatarWrapper}>
                <ActivityIndicator color="#fff" size="large" />
              </View>
            ) : profile?.profileImageUrl ? (
              <Image
                source={{ uri: profile.profileImageUrl }}
                style={styles.avatarImage}
                resizeMode="cover"
                onError={(e) => console.log("IMAGE ERROR:", e.nativeEvent)}
              />
            ) : (
              <View style={[styles.avatarWrapper, {
                backgroundColor: profile.gender === "MALE" ? "#2980b9" : "#e91e8c",
              }]}>
                <Text style={styles.avatarText}>{profile.fullName?.charAt(0)}</Text>
              </View>
            )}
            <View style={styles.cameraIcon}>
              <Text style={styles.cameraIconText}>📷</Text>
            </View>
          </TouchableOpacity>

          <Text style={styles.headerName}>{profile.fullName}</Text>
          <Text style={styles.headerPassport}>🎫 {profile.studentPassportId}</Text>
          <Text style={styles.headerHint}>Tap photo to update</Text>

          {/* QUICK STATS */}
          <View style={styles.quickStats}>
            <View style={styles.quickStat}>
              <Text style={styles.quickStatValue}>{profile.currentClass || "N/A"}</Text>
              <Text style={styles.quickStatLabel}>Class</Text>
            </View>
            <View style={styles.quickStatDivider} />
            <View style={styles.quickStat}>
              <Text style={[styles.quickStatValue, {
                color: profile.cumulativeAverage >= 50 ? "#27ae60" : "#e74c3c",
              }]}>
                {profile.cumulativeAverage != null ? `${profile.cumulativeAverage}%` : "N/A"}
              </Text>
              <Text style={styles.quickStatLabel}>Avg</Text>
            </View>
            <View style={styles.quickStatDivider} />
            <View style={styles.quickStat}>
              <Text style={[styles.quickStatValue, {
                color: profile.status === "ACTIVE" ? "#27ae60" : "#e74c3c",
              }]}>
                {profile.status}
              </Text>
              <Text style={styles.quickStatLabel}>Status</Text>
            </View>
          </View>
        </View>

        {/* TABS */}
        <View style={styles.tabs}>
          {([
            { key: "overview", label: "Overview" },
            { key: "behaviour", label: "Behaviour" },
            { key: "fees", label: "Fees" },
          ] as const).map((t) => (
            <TouchableOpacity
              key={t.key}
              style={[styles.tab, activeTab === t.key && styles.activeTab]}
              onPress={() => setActiveTab(t.key)}
            >
              <Text style={[styles.tabText, activeTab === t.key && styles.activeTabText]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* TAB CONTENT */}
        <View style={styles.content}>
          {activeTab === "overview" && renderOverview()}
          {activeTab === "behaviour" && renderBehaviour()}
          {activeTab === "fees" && renderFees()}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f0f4f8" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  loadingText: { color: "#7f8c8d", fontSize: 15, marginTop: 12 },
  emptyText: { color: "#7f8c8d", fontSize: 15 },

  header: { backgroundColor: "#2c3e50", paddingVertical: 28, paddingHorizontal: 20, alignItems: "center" },
  avatarWrapper: { width: 100, height: 100, borderRadius: 50, justifyContent: "center", alignItems: "center", overflow: "hidden" },
  avatarImage: { width: 100, height: 100, borderRadius: 50, backgroundColor: "#ddd" },
  avatarText: { color: "#fff", fontSize: 36, fontWeight: "800" },
  cameraIcon: { position: "absolute", bottom: 0, right: 0, backgroundColor: "#fff", borderRadius: 14, padding: 4 },
  cameraIconText: { fontSize: 16 },
  headerName: { color: "#fff", fontSize: 20, fontWeight: "700", marginTop: 10 },
  headerPassport: { color: "rgba(255,255,255,0.6)", fontSize: 12, marginTop: 4 },
  headerHint: { color: "rgba(255,255,255,0.4)", fontSize: 11, marginTop: 4, marginBottom: 16 },

  quickStats: { flexDirection: "row", backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 12, padding: 14, marginTop: 4, width: "100%" },
  quickStat: { flex: 1, alignItems: "center" },
  quickStatDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.2)" },
  quickStatValue: { color: "#fff", fontSize: 14, fontWeight: "700", marginBottom: 2 },
  quickStatLabel: { color: "rgba(255,255,255,0.6)", fontSize: 11 },

  tabs: { flexDirection: "row", backgroundColor: "#fff", elevation: 2 },
  tab: { flex: 1, paddingVertical: 13, alignItems: "center", borderBottomWidth: 3, borderBottomColor: "transparent" },
  activeTab: { borderBottomColor: "#2980b9" },
  tabText: { fontSize: 13, fontWeight: "600", color: "#7f8c8d" },
  activeTabText: { color: "#2980b9" },

  content: { padding: 16 },
  sectionTitle: { fontSize: 13, fontWeight: "700", color: "#7f8c8d", textTransform: "uppercase", letterSpacing: 0.8, marginTop: 16, marginBottom: 8 },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 12, elevation: 1 },
  detailRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: "#f0f4f8" },
  detailLabel: { fontSize: 13, color: "#7f8c8d", flex: 1 },
  detailValue: { fontSize: 13, fontWeight: "600", color: "#2c3e50", flex: 1, textAlign: "right" },

  behaviourHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  behaviourDate: { fontSize: 13, fontWeight: "700", color: "#2c3e50" },
  ratingBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  ratingText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  commentBox: { marginTop: 10, backgroundColor: "#f8f9fa", borderRadius: 8, padding: 10 },
  commentLabel: { fontSize: 11, fontWeight: "700", color: "#7f8c8d", marginBottom: 4 },
  commentText: { fontSize: 13, color: "#2c3e50", lineHeight: 18 },

  feeHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  feeAmount: { fontSize: 16, fontWeight: "800", color: "#2c3e50" },
  feeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  feeBadgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },

  emptyTab: { alignItems: "center", paddingVertical: 48 },
  emptyTabText: { color: "#b0bec5", fontSize: 14 },
});