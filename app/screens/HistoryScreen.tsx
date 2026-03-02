import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../services/api";

interface TestResult {
  id: number;
  child_id: number;
  jenis_diskalkulia: {
    code: string;
    name: string;
    description: string;
  };
  cf_value: number;
  cf_percentage: number;
  risk_level: string;
  result_status: string;
  matched_symptoms_count: number;
  total_questions: number;
  yes_answers: number;
  recommendations: string;
  test_date: string;
  child: {
    name: string;
    age: number;
    gender: string;
  };
}

export default function HistoryScreen() {
  const router = useRouter();

  const [history, setHistory] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      console.log("=== LOADING HISTORY ===");
      const response = await api.get("/test-result/all");

      console.log("Response status:", response.status);
      console.log("Response data:", JSON.stringify(response.data, null, 2));

      if (response.data?.success && response.data?.data) {
        setHistory(response.data.data);
        console.log("✓ Loaded", response.data.data.length, "test results");
      } else {
        console.log("No history found");
        setHistory([]);
      }
    } catch (error: any) {
      console.error("=== LOAD HISTORY ERROR ===");
      console.error("Error:", error.message);

      if (error.response) {
        console.error("Response status:", error.response.status);
        console.error("Response data:", error.response.data);
      }

      let errorMessage = "Gagal memuat riwayat tes";

      if (error.response?.status === 401) {
        errorMessage = "Sesi Anda telah berakhir. Silakan login kembali.";
        router.replace("/login");
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      Alert.alert("Error", errorMessage);
      setHistory([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadHistory();
  };

  const getRiskColor = (riskLevel: string) => {
    const level = riskLevel?.toLowerCase() || "";
    if (level.includes("tinggi")) return "#f44336";
    if (level.includes("sedang")) return "#FF9800";
    if (level.includes("rendah")) return "#4CAF50";
    return "#9E9E9E";
  };

  const getStatusColor = (status: string) => {
    const stat = status?.toLowerCase() || "";
    if (stat.includes("penyimpangan")) return "#f44336";
    if (stat.includes("meragukan")) return "#FF9800";
    if (stat.includes("normal")) return "#4CAF50";
    return "#9E9E9E";
  };

  const getRiskIcon = (riskLevel: string): any => {
    const level = riskLevel?.toLowerCase() || "";
    if (level.includes("tinggi")) return "alert-circle";
    if (level.includes("sedang")) return "warning";
    if (level.includes("rendah")) return "checkmark-circle";
    return "help-circle";
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Tanggal tidak tersedia";
    }
  };

  const getRelativeTime = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) {
        return "Baru saja";
      } else if (diffMins < 60) {
        return `${diffMins} menit yang lalu`;
      } else if (diffHours < 24) {
        return `${diffHours} jam yang lalu`;
      } else if (diffDays < 7) {
        return `${diffDays} hari yang lalu`;
      } else {
        return formatDate(dateString);
      }
    } catch {
      return formatDate(dateString);
    }
  };

  const viewDetail = (item: TestResult) => {
    console.log("=== VIEWING DETAIL ===");
    console.log("Test ID:", item.id);
    console.log("Child:", item.child.name);

    router.push({
      pathname: "/screens/ResultScreen",
      params: {
        testResultId: item.id.toString(),
        childId: item.child_id.toString(),
        childName: item.child.name,
        childAge: item.child.age.toString(),
        childGender: item.child.gender,
        jenisDiskalkuliaCode: item.jenis_diskalkulia.code,
        jenisDiskalkuliaName: item.jenis_diskalkulia.name,
        jenisDiskalkuliaDescription: item.jenis_diskalkulia.description,
        cfValue: item.cf_value.toString(),
        cfPercentage: item.cf_percentage.toString(),
        riskLevel: item.risk_level,
        resultStatus: item.result_status,
        matchedSymptomsCount: item.matched_symptoms_count.toString(),
        totalQuestions: item.total_questions.toString(),
        yesAnswers: item.yes_answers.toString(),
        recommendations: item.recommendations,
        testDate: item.test_date,
      },
    });
  };

  const deleteTest = (item: TestResult) => {
    Alert.alert(
      "Hapus Hasil Tes",
      `Apakah Anda yakin ingin menghapus hasil tes untuk ${item.child.name}?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await api.delete(`/test-result/${item.id}`);

              if (response.data?.success) {
                Alert.alert("Berhasil", "Hasil tes berhasil dihapus");
                loadHistory();
              } else {
                throw new Error(response.data?.message || "Gagal menghapus");
              }
            } catch (error: any) {
              Alert.alert(
                "Error",
                error.response?.data?.message ||
                  error.message ||
                  "Gagal menghapus hasil tes"
              );
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Memuat riwayat tes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Riwayat Tes</Text>
        <TouchableOpacity onPress={loadHistory} style={styles.refreshButton}>
          <Ionicons name="refresh" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {history.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={80} color="#CCC" />
            <Text style={styles.emptyTitle}>Belum Ada Riwayat</Text>
            <Text style={styles.emptyText}>
              Anda belum pernah melakukan tes skrining diskalkulia.{"\n"}
              Mulai tes sekarang untuk melihat hasilnya di sini.
            </Text>
            <TouchableOpacity
              style={styles.startButton}
              onPress={() => router.push("/screens/TestScreen")}
            >
              <Ionicons name="add-circle-outline" size={20} color="#FFF" />
              <Text style={styles.startButtonText}>Mulai Tes</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Summary Card */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryItem}>
                <Ionicons name="document-text" size={24} color="#2196F3" />
                <View style={styles.summaryInfo}>
                  <Text style={styles.summaryValue}>{history.length}</Text>
                  <Text style={styles.summaryLabel}>Total Tes</Text>
                </View>
              </View>

              <View style={styles.summaryDivider} />

              <View style={styles.summaryItem}>
                <Ionicons name="people" size={24} color="#4CAF50" />
                <View style={styles.summaryInfo}>
                  <Text style={styles.summaryValue}>
                    {new Set(history.map((h) => h.child_id)).size}
                  </Text>
                  <Text style={styles.summaryLabel}>Anak</Text>
                </View>
              </View>

              <View style={styles.summaryDivider} />

              <View style={styles.summaryItem}>
                <Ionicons name="calendar" size={24} color="#FF9800" />
                <View style={styles.summaryInfo}>
                  <Text style={styles.summaryValue}>
                    {history[0]
                      ? new Date(history[0].test_date).toLocaleDateString(
                          "id-ID",
                          { day: "numeric", month: "short" }
                        )
                      : "-"}
                  </Text>
                  <Text style={styles.summaryLabel}>Terakhir</Text>
                </View>
              </View>
            </View>

            {/* History List */}
            <Text style={styles.sectionTitle}>Riwayat Tes</Text>

            {history.map((item) => (
              <View key={item.id} style={styles.historyCard}>
                {/* Header */}
                <View style={styles.cardHeader}>
                  <View style={styles.childInfo}>
                    <Ionicons
                      name={
                        item.child.gender?.toLowerCase() === "laki-laki"
                          ? "male"
                          : "female"
                      }
                      size={20}
                      color="#2196F3"
                    />
                    <View style={styles.childTextInfo}>
                      <Text style={styles.childName}>{item.child.name}</Text>
                      <Text style={styles.childAge}>
                        {item.child.age} tahun
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.riskBadge,
                      { backgroundColor: getRiskColor(item.risk_level) },
                    ]}
                  >
                    <Ionicons
                      name={getRiskIcon(item.risk_level)}
                      size={16}
                      color="#FFF"
                    />
                    <Text style={styles.riskBadgeText}>{item.risk_level}</Text>
                  </View>
                </View>

                {/* Diagnosis */}
                <View style={styles.diagnosisContainer}>
                  <Text style={styles.diagnosisCode}>
                    {item.jenis_diskalkulia.code}
                  </Text>
                  <Text style={styles.diagnosisName}>
                    {item.jenis_diskalkulia.name}
                  </Text>
                </View>

                {/* Stats Row */}
                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>CF</Text>
                    <Text style={styles.statValue}>
                      {item.cf_percentage.toFixed(0)}%
                    </Text>
                  </View>

                  <View style={styles.statDivider} />

                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Status</Text>
                    <Text
                      style={[
                        styles.statValue,
                        { color: getStatusColor(item.result_status) },
                      ]}
                    >
                      {item.result_status}
                    </Text>
                  </View>

                  <View style={styles.statDivider} />

                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Gejala</Text>
                    <Text style={styles.statValue}>
                      {item.matched_symptoms_count}/{item.total_questions}
                    </Text>
                  </View>
                </View>

                {/* Date & Actions */}
                <View style={styles.cardFooter}>
                  <View style={styles.dateContainer}>
                    <Ionicons name="time-outline" size={14} color="#999" />
                    <Text style={styles.dateText}>
                      {getRelativeTime(item.test_date)}
                    </Text>
                  </View>

                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.viewButton}
                      onPress={() => viewDetail(item)}
                    >
                      <Ionicons name="eye-outline" size={16} color="#2196F3" />
                      <Text style={styles.viewButtonText}>Detail</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={() => deleteTest(item)}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={16}
                        color="#f44336"
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  header: {
    backgroundColor: "#2196F3",
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFF",
    flex: 1,
    marginLeft: 10,
  },
  refreshButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    marginTop: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginTop: 20,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  startButton: {
    flexDirection: "row",
    backgroundColor: "#2196F3",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    gap: 8,
  },
  startButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  summaryCard: {
    backgroundColor: "#FFF",
    marginHorizontal: 15,
    marginTop: 15,
    padding: 20,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "space-around",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryItem: {
    alignItems: "center",
    flex: 1,
  },
  summaryInfo: {
    alignItems: "center",
    marginTop: 8,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  summaryLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: "#E0E0E0",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginHorizontal: 15,
    marginTop: 20,
    marginBottom: 10,
  },
  historyCard: {
    backgroundColor: "#FFF",
    marginHorizontal: 15,
    marginBottom: 12,
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  childInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  childTextInfo: {
    marginLeft: 8,
  },
  childName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  childAge: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  riskBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  riskBadgeText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
  },
  diagnosisContainer: {
    backgroundColor: "#E3F2FD",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  diagnosisCode: {
    fontSize: 12,
    color: "#1976D2",
    fontWeight: "600",
    marginBottom: 4,
  },
  diagnosisName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1565C0",
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#F0F0F0",
    marginBottom: 12,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statLabel: {
    fontSize: 12,
    color: "#999",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: "#E0E0E0",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    color: "#999",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 8,
  },
  viewButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E3F2FD",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  viewButtonText: {
    fontSize: 12,
    color: "#2196F3",
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "#FFEBEE",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
});
