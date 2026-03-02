import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
// import axios from "axios";
import api from "@/app/services/api";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

// const API_URL = "http://10.13.20.44:3000/api";

interface Child {
  id: number;
  name: string;
  age: number;
  gender: string;
}

interface Question {
  id: number;
  text: string;
  category: string;
}

export default function TestScreen() {
  const router = useRouter();

  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChild, setSelectedChild] = useState<number | null>(null);
  const [showChildPicker, setShowChildPicker] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [testStarted, setTestStarted] = useState(false);

  useEffect(() => {
    loadData();
    loadProgress();
  }, []);

  const loadData = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      if (!token) {
        Alert.alert("Error", "Silakan login terlebih dahulu");
        router.replace("/login");
        return;
      }

      // Fetch children
      const childrenResponse = await api.get("/child");

      if (childrenResponse.data?.success && childrenResponse.data?.data) {
        setChildren(childrenResponse.data.data);
      }

      // Fetch questions
      const questionsResponse = await api.get("/expert/questions");

      if (questionsResponse.data?.success && questionsResponse.data?.data) {
        setQuestions(questionsResponse.data.data);
      }
    } catch (error: any) {
      console.error("Load data error:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Gagal memuat data"
      );
    } finally {
      setLoading(false);
    }
  };

  // Load saved progress
  const loadProgress = async () => {
    try {
      const savedProgress = await AsyncStorage.getItem("test_progress");
      if (savedProgress) {
        const progress = JSON.parse(savedProgress);
        setSelectedChild(progress.childId);
        setAnswers(progress.answers);
        setCurrentQuestion(progress.currentQuestion || 0);
        setTestStarted(progress.testStarted || false);
      }
    } catch (error) {
      console.error("Load progress error:", error);
    }
  };

  // Auto-save progress
  const saveProgress = async () => {
    try {
      const progress = {
        childId: selectedChild,
        answers,
        currentQuestion,
        testStarted,
        lastSaved: new Date().toISOString(),
      };
      await AsyncStorage.setItem("test_progress", JSON.stringify(progress));
    } catch (error) {
      console.error("Save progress error:", error);
    }
  };

  // Save progress setiap kali ada perubahan
  useEffect(() => {
    if (testStarted && selectedChild) {
      saveProgress();
    }
  }, [answers, currentQuestion, selectedChild, testStarted]);

  const handleAnswer = (answer: boolean) => {
    const questionId = questions[currentQuestion].id;
    setAnswers({ ...answers, [questionId]: answer });

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const calculateResults = () => {
    const totalQuestions = questions.length;
    const yesAnswers = Object.values(answers).filter((a) => a === true).length;
    const totalScore = yesAnswers;
    const percentage = (yesAnswers / totalQuestions) * 100;

    let result = "Normal";
    let riskLevel = "Rendah";
    let cfValue = percentage / 100;

    if (percentage >= 70) {
      result = "Penyimpangan";
      riskLevel = "Tinggi";
    } else if (percentage >= 40) {
      result = "Meragukan";
      riskLevel = "Sedang";
    }

    const recommendations = generateRecommendations(result, riskLevel);

    return {
      totalScore,
      percentage: parseFloat(percentage.toFixed(2)),
      result,
      riskLevel,
      cfValue: parseFloat(cfValue.toFixed(2)),
      recommendations,
    };
  };

  const generateRecommendations = (
    result: string,
    riskLevel: string
  ): string => {
    if (riskLevel === "Tinggi") {
      return "Hasil menunjukkan risiko tinggi diskalkulia. Segera konsultasi dengan dokter spesialis anak tumbuh kembang atau psikolog anak untuk pemeriksaan lebih lanjut dan intervensi dini.";
    } else if (riskLevel === "Sedang") {
      return "Terdapat beberapa indikasi yang perlu diperhatikan. Disarankan untuk melakukan pemeriksaan lanjutan ke dokter spesialis anak atau psikolog anak untuk evaluasi lebih mendalam.";
    } else {
      return "Perkembangan anak menunjukkan hasil yang baik. Tetap lakukan stimulasi dan monitoring perkembangan secara berkala.";
    }
  };

  const handleSubmit = async () => {
    if (!selectedChild) {
      Alert.alert("Error", "Pilih anak terlebih dahulu");
      return;
    }

    if (Object.keys(answers).length !== questions.length) {
      Alert.alert("Error", "Harap jawab semua pertanyaan");
      return;
    }

    setSubmitting(true);

    try {
      console.log("=== SUBMIT TEST ===");
      console.log("Selected Child:", selectedChild);
      console.log("Total Questions:", questions.length);
      console.log("Answered:", Object.keys(answers).length);
      console.log("Answers:", JSON.stringify(answers, null, 2));

      // 🔥 Format data yang akan dikirim
      const testData = {
        child_id: selectedChild,
        answers: answers, // {1: true, 2: false, 3: true, ...}
      };

      console.log("Sending data:", JSON.stringify(testData, null, 2));

      // 🔥 Submit ke backend
      const response = await api.post("/test-result/save", testData);

      console.log("Response status:", response.status);
      console.log("Response data:", JSON.stringify(response.data, null, 2));

      if (response.data?.success) {
        // Clear progress
        await AsyncStorage.removeItem("test_progress");

        const result = response.data.data;
        const selectedChildData = children.find((c) => c.id === selectedChild);

        console.log("Test Result:", result);
        console.log("Jenis Diskalkulia:", result.jenis_diskalkulia);

        // 🔥 Navigate ke result screen
        router.push({
          pathname: "/screens/ResultScreen",
          params: {
            testResultId: result.id.toString(),
            childId: result.child_id.toString(),
            childName: selectedChildData?.name || "",

            // 🔥 HANDLE JENIS DISKALKULIA (bisa object atau string)
            jenisDiskalkulia:
              typeof result.jenis_diskalkulia === "object"
                ? result.jenis_diskalkulia.code
                : result.jenis_diskalkulia,

            jenisDiskalkuliaName:
              typeof result.jenis_diskalkulia === "object"
                ? result.jenis_diskalkulia.name
                : result.definition?.name || "",

            cfValue: result.cf_value.toString(),
            percentage: result.cf_percentage.toString(),
            riskLevel: result.risk_level || "",
            resultStatus: result.result_status || "",
            recommendations: result.recommendations || "",
          },
        });
      } else {
        throw new Error(response.data?.message || "Submit gagal");
      }
    } catch (error: any) {
      console.error("=== SUBMIT ERROR ===");
      console.error("Error message:", error.message);

      if (error.response) {
        console.error("Response status:", error.response.status);
        console.error(
          "Response data:",
          JSON.stringify(error.response.data, null, 2)
        );
        console.error("Response headers:", error.response.headers);
      } else if (error.request) {
        console.error("No response received");
        console.error("Request:", error.request);
      }

      console.error("Error config:", error.config);
      console.error("===================");

      let errorMessage = "Gagal submit tes";

      if (error.response) {
        const data = error.response.data;
        errorMessage =
          data?.message || data?.error || `Error ${error.response.status}`;
      } else if (error.request) {
        errorMessage =
          "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.";
      } else {
        errorMessage = error.message;
      }

      Alert.alert("Error Submit", errorMessage);
    } finally {
      setSubmitting(false);
    }
  };
  const startTest = () => {
    if (!selectedChild) {
      Alert.alert("Error", "Pilih anak terlebih dahulu");
      return;
    }
    setTestStarted(true);
  };

  const resetTest = () => {
    Alert.alert(
      "Reset Test",
      "Apakah Anda yakin ingin mereset tes? Semua progress akan hilang.",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            setAnswers({});
            setCurrentQuestion(0);
            setTestStarted(false);
            setSelectedChild(null);
            await AsyncStorage.removeItem("test_progress");
          },
        },
      ]
    );
  };

  const getSelectedChildName = () => {
    const child = children.find((c) => c.id === selectedChild);
    return child ? `${child.name} (${child.age} tahun)` : "Pilih anak";
  };

  const progress =
    questions.length > 0
      ? ((Object.keys(answers).length / questions.length) * 100).toFixed(0)
      : "0";

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Memuat data...</Text>
      </View>
    );
  }

  if (!testStarted) {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.title}>Tes Skrining Diskalkulia</Text>
            <Text style={styles.subtitle}>
              Pilih anak untuk memulai penilaian
            </Text>
          </View>
        </View>

        <View style={styles.pickerContainer}>
          <Text style={styles.label}>Pilih Anak:</Text>
          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setShowChildPicker(true)}
          >
            <Text
              style={[
                styles.dropdownText,
                !selectedChild && styles.placeholderText,
              ]}
            >
              {getSelectedChildName()}
            </Text>
            <Ionicons name="chevron-down" size={24} color="#666" />
          </TouchableOpacity>
        </View>

        {Object.keys(answers).length > 0 && (
          <View style={styles.progressNotification}>
            <Ionicons name="information-circle" size={24} color="#2196F3" />
            <View style={styles.progressNotificationText}>
              <Text style={styles.progressNotificationTitle}>
                Progress Tersimpan
              </Text>
              <Text style={styles.progressNotificationSubtitle}>
                Anda telah menjawab {Object.keys(answers).length} dari{" "}
                {questions.length} pertanyaan
              </Text>
            </View>
          </View>
        )}

        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>Informasi Tes:</Text>
          <View style={styles.infoItem}>
            <Ionicons name="document-text-outline" size={20} color="#2196F3" />
            <Text style={styles.infoText}>
              Total Pertanyaan: {questions.length}
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="time-outline" size={20} color="#2196F3" />
            <Text style={styles.infoText}>
              Estimasi Waktu: {Math.ceil(questions.length / 2)} menit
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons
              name="checkmark-circle-outline"
              size={20}
              color="#2196F3"
            />
            <Text style={styles.infoText}>
              Jawab semua pertanyaan dengan jujur
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="save-outline" size={20} color="#2196F3" />
            <Text style={styles.infoText}>Progress tersimpan otomatis</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.startButton, !selectedChild && styles.buttonDisabled]}
          onPress={startTest}
          disabled={!selectedChild}
        >
          <Text style={styles.buttonText}>
            {Object.keys(answers).length > 0 ? "Lanjutkan Tes" : "Mulai Tes"}
          </Text>
        </TouchableOpacity>

        {Object.keys(answers).length > 0 && (
          <TouchableOpacity style={styles.resetButton} onPress={resetTest}>
            <Text style={styles.resetButtonText}>Reset Tes</Text>
          </TouchableOpacity>
        )}

        {/* Child Picker Modal */}
        <Modal
          visible={showChildPicker}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowChildPicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Pilih Anak</Text>
                <TouchableOpacity onPress={() => setShowChildPicker(false)}>
                  <Ionicons name="close" size={28} color="#666" />
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.modalList}>
                {children.length === 0 ? (
                  <View style={styles.emptyState}>
                    <Ionicons
                      name="person-add-outline"
                      size={48}
                      color="#CCC"
                    />
                    <Text style={styles.emptyText}>Belum ada data anak</Text>
                    <Text style={styles.emptySubtext}>
                      Tambahkan data anak terlebih dahulu
                    </Text>
                  </View>
                ) : (
                  children.map((child) => (
                    <TouchableOpacity
                      key={child.id}
                      style={[
                        styles.modalItem,
                        selectedChild === child.id && styles.modalItemSelected,
                      ]}
                      onPress={() => {
                        setSelectedChild(child.id);
                        setShowChildPicker(false);
                      }}
                    >
                      <View style={styles.modalItemContent}>
                        <Ionicons
                          name={
                            child.gender === "laki-laki" ? "male" : "female"
                          }
                          size={24}
                          color={
                            selectedChild === child.id ? "#2196F3" : "#666"
                          }
                        />
                        <View style={styles.modalItemText}>
                          <Text
                            style={[
                              styles.modalItemName,
                              selectedChild === child.id &&
                                styles.modalItemNameSelected,
                            ]}
                          >
                            {child.name}
                          </Text>
                          <Text style={styles.modalItemAge}>
                            {child.age} tahun
                          </Text>
                        </View>
                      </View>
                      {selectedChild === child.id && (
                        <Ionicons
                          name="checkmark-circle"
                          size={24}
                          color="#2196F3"
                        />
                      )}
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </ScrollView>
    );
  }

  if (questions.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color="#f44336" />
        <Text style={styles.errorText}>Tidak ada pertanyaan tersedia</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            setLoading(true);
            loadData();
          }}
        >
          <Text style={styles.retryButtonText}>Coba Lagi</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const question = questions[currentQuestion];
  const isLastQuestion = currentQuestion === questions.length - 1;
  const allQuestionsAnswered = Object.keys(answers).length === questions.length;

  return (
    <View style={styles.container}>
      {/* Header dengan Progress */}
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <TouchableOpacity onPress={resetTest} style={styles.resetIconButton}>
            <Ionicons name="refresh" size={20} color="#666" />
          </TouchableOpacity>
          <Text style={styles.progressText}>
            Pertanyaan {currentQuestion + 1} dari {questions.length}
          </Text>
          <View style={{ width: 20 }} />
        </View>
        <View style={styles.progressBar}>
          <View
            style={[styles.progressFill, { width: `${progress}%` as any }]}
          />
        </View>
        <Text style={styles.progressPercentage}>{progress}% Selesai</Text>
      </View>

      {/* Question Content */}
      <ScrollView style={styles.questionContainer}>
        <View style={styles.categoryBadge}>
          <Text style={styles.category}>{question.category}</Text>
        </View>
        <Text style={styles.questionText}>{question.text}</Text>

        <View style={styles.answersContainer}>
          <TouchableOpacity
            style={[
              styles.answerButton,
              styles.yesButton,
              answers[question.id] === true && styles.yesButtonSelected,
            ]}
            onPress={() => handleAnswer(true)}
          >
            <Ionicons
              name={
                answers[question.id] === true
                  ? "checkmark-circle"
                  : "checkmark-circle-outline"
              }
              size={32}
              color={answers[question.id] === true ? "#4CAF50" : "#999"}
            />
            <Text
              style={[
                styles.answerText,
                answers[question.id] === true && styles.yesTextSelected,
              ]}
            >
              Ya
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.answerButton,
              styles.noButton,
              answers[question.id] === false && styles.noButtonSelected,
            ]}
            onPress={() => handleAnswer(false)}
          >
            <Ionicons
              name={
                answers[question.id] === false
                  ? "close-circle"
                  : "close-circle-outline"
              }
              size={32}
              color={answers[question.id] === false ? "#f44336" : "#999"}
            />
            <Text
              style={[
                styles.answerText,
                answers[question.id] === false && styles.noTextSelected,
              ]}
            >
              Tidak
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Navigation Footer */}
      <View style={styles.navigationContainer}>
        {currentQuestion > 0 && (
          <TouchableOpacity
            style={styles.navButton}
            onPress={() => setCurrentQuestion(currentQuestion - 1)}
          >
            <Ionicons name="chevron-back" size={20} color="#2196F3" />
            <Text style={styles.navButtonText}>Sebelumnya</Text>
          </TouchableOpacity>
        )}

        <View style={{ flex: currentQuestion === 0 ? 1 : 0 }} />

        {isLastQuestion && allQuestionsAnswered ? (
          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.submitButtonText}>Kirim Hasil</Text>
                <Ionicons name="checkmark" size={20} color="#fff" />
              </>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[
              styles.navButton,
              answers[question.id] === undefined && styles.buttonDisabled,
            ]}
            onPress={() => setCurrentQuestion(currentQuestion + 1)}
            disabled={
              answers[question.id] === undefined ||
              currentQuestion >= questions.length - 1
            }
          >
            <Text style={styles.navButtonText}>Selanjutnya</Text>
            <Ionicons name="chevron-forward" size={20} color="#2196F3" />
          </TouchableOpacity>
        )}
      </View>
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
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#f44336",
    textAlign: "center",
    marginTop: 16,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: "#2196F3",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  header: {
    backgroundColor: "#2196F3",
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
  },
  pickerContainer: {
    padding: 20,
    backgroundColor: "#fff",
    marginTop: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 10,
  },
  dropdownButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  dropdownText: {
    fontSize: 16,
    color: "#333",
    flex: 1,
  },
  placeholderText: {
    color: "#999",
  },
  progressNotification: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E3F2FD",
    padding: 15,
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 8,
    gap: 10,
  },
  progressNotificationText: {
    flex: 1,
  },
  progressNotificationTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1976D2",
  },
  progressNotificationSubtitle: {
    fontSize: 12,
    color: "#1565C0",
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  modalList: {
    padding: 10,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#999",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#BBB",
    marginTop: 8,
  },
  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    borderRadius: 8,
    marginVertical: 5,
    backgroundColor: "#f5f5f5",
  },
  modalItemSelected: {
    backgroundColor: "#E3F2FD",
  },
  modalItemContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  modalItemText: {
    marginLeft: 15,
    flex: 1,
  },
  modalItemName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  modalItemNameSelected: {
    color: "#2196F3",
  },
  modalItemAge: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  infoContainer: {
    padding: 20,
    backgroundColor: "#fff",
    marginTop: 10,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 15,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 10,
  },
  startButton: {
    margin: 20,
    padding: 15,
    backgroundColor: "#2196F3",
    borderRadius: 8,
    alignItems: "center",
  },
  resetButton: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    backgroundColor: "#fff",
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#f44336",
  },
  resetButtonText: {
    fontSize: 16,
    color: "#f44336",
    fontWeight: "600",
  },
  progressContainer: {
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  resetIconButton: {
    padding: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  progressBar: {
    height: 8,
    backgroundColor: "#e0e0e0",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#4CAF50",
  },
  progressPercentage: {
    fontSize: 12,
    color: "#666",
    marginTop: 5,
    textAlign: "right",
  },
  questionContainer: {
    flex: 1,
    padding: 20,
  },
  categoryBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#E3F2FD",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 16,
  },
  category: {
    fontSize: 12,
    color: "#2196F3",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  questionText: {
    fontSize: 18,
    color: "#333",
    lineHeight: 26,
    marginBottom: 30,
    fontWeight: "500",
  },
  answersContainer: {
    gap: 15,
  },
  answerButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#e0e0e0",
  },
  yesButton: {
    backgroundColor: "#F1F8F4",
  },
  yesButtonSelected: {
    borderColor: "#4CAF50",
    backgroundColor: "#E8F5E9",
  },
  noButton: {
    backgroundColor: "#FFF5F5",
  },
  noButtonSelected: {
    borderColor: "#f44336",
    backgroundColor: "#FFEBEE",
  },
  answerText: {
    fontSize: 16,
    color: "#666",
    fontWeight: "600",
    marginLeft: 15,
  },
  yesTextSelected: {
    color: "#4CAF50",
  },
  noTextSelected: {
    color: "#f44336",
  },
  navigationContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    gap: 10,
  },
  navButton: {
    flexDirection: "row",
    flex: 1,
    padding: 15,
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  navButtonText: {
    fontSize: 16,
    color: "#2196F3",
    fontWeight: "600",
  },
  submitButton: {
    flexDirection: "row",
    flex: 1,
    padding: 15,
    backgroundColor: "#4CAF50",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  submitButtonText: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "600",
  },
  buttonText: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "600",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
