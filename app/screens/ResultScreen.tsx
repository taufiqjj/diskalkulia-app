import api from "@/app/services/api";
import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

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

export default function ResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();

  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);

  useEffect(() => {
    loadResultDetail();
  }, []);

  const loadResultDetail = async () => {
    if (params.testResultId) {
      try {
        setLoading(true);
        const response = await api.get(`/test-result/${params.testResultId}`);
        if (response.data?.success) {
          setResult(response.data.data);
          return;
        }
      } catch (error) {
        console.error("Failed to load from API:", error);
      } finally {
        setLoading(false);
      }
    }
    constructResultFromParams();
  };

  const constructResultFromParams = () => {
    const constructedResult: TestResult = {
      id: parseInt(params.testResultId as string) || 0,
      child_id: parseInt(params.childId as string) || 0,
      jenis_diskalkulia: {
        code: (params.jenisDiskalkuliaCode as string) || "",
        name: (params.jenisDiskalkuliaName as string) || "Tidak Terdeteksi",
        description: (params.jenisDiskalkuliaDescription as string) || "",
      },
      cf_value: parseFloat(params.cfValue as string) || 0,
      cf_percentage: parseFloat(params.cfPercentage as string) || 0,
      risk_level: (params.riskLevel as string) || "Tidak Diketahui",
      result_status: (params.resultStatus as string) || "Tidak Diketahui",
      matched_symptoms_count:
        parseInt(params.matchedSymptomsCount as string) || 0,
      total_questions: parseInt(params.totalQuestions as string) || 33,
      yes_answers: parseInt(params.yesAnswers as string) || 0,
      recommendations: (params.recommendations as string) || "",
      test_date: (params.testDate as string) || new Date().toISOString(),
      child: {
        name: (params.childName as string) || "",
        age: parseInt(params.childAge as string) || 0,
        gender: (params.childGender as string) || "",
      },
    };
    setResult(constructedResult);
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "Tinggi":
        return "#EF4444";
      case "Sedang":
        return "#F59E0B";
      case "Rendah":
        return "#22C55E";
      default:
        return "#9E9E9E";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Penyimpangan":
        return "#EF4444";
      case "Meragukan":
        return "#F59E0B";
      case "Normal":
        return "#22C55E";
      default:
        return "#9E9E9E";
    }
  };

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case "Tinggi":
        return "alert-circle";
      case "Sedang":
        return "warning";
      case "Rendah":
        return "checkmark-circle";
      default:
        return "help-circle";
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("id-ID", {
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

  const generatePdfHtml = (data: TestResult) => {
    const riskColor = getRiskColor(data.risk_level);
    const statusColor = getStatusColor(data.result_status);
    const progressWidth = Math.min(data.cf_percentage, 100);

    return `
  <!DOCTYPE html>
  <html lang="id">
  <head>
    <meta charset="UTF-8"/>
    <style>
      @page {
        size: A4;
        margin: 0;
      }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body {
        width: 210mm;
        height: 297mm;
        font-family: 'Helvetica Neue', Arial, sans-serif;
        color: #1E1B4B;
        background: #fff;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }

      .page {
        width: 210mm;
        height: 297mm;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        background: #fff;
      }

      /* ── HEADER ── */
      .header {
        background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%);
        padding: 14px 24px 12px;
        color: white;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-shrink: 0;
      }
      .header-left .app-label {
        font-size: 9px;
        letter-spacing: 2px;
        opacity: 0.75;
        text-transform: uppercase;
      }
      .header-left .title {
        font-size: 20px;
        font-weight: 800;
        line-height: 1.2;
        margin: 2px 0 4px;
      }
      .badge {
        display: inline-block;
        background: rgba(255,255,255,0.2);
        border: 1px solid rgba(255,255,255,0.5);
        color: white;
        padding: 2px 10px;
        border-radius: 20px;
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 1px;
      }
      .header-right {
        text-align: right;
        font-size: 11px;
        opacity: 0.85;
        line-height: 1.6;
      }
      .header-right .id {
        font-size: 13px;
        font-weight: 700;
        opacity: 1;
      }

      /* ── BODY ── */
      .body {
        flex: 1;
        padding: 14px 24px 10px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        overflow: hidden;
      }

      /* ROW LAYOUT */
      .row { display: flex; gap: 10px; }
      .col { flex: 1; }

      /* ── CHILD CARD ── */
      .child-card {
        background: linear-gradient(135deg, #EDE9FE 0%, #E0F2FE 100%);
        border-radius: 10px;
        padding: 10px 16px;
        display: flex;
        align-items: center;
        gap: 14px;
        flex-shrink: 0;
      }
      .avatar {
        width: 48px; height: 48px;
        background: #4F46E5;
        border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        font-size: 24px;
        flex-shrink: 0;
      }
      .child-name { font-size: 16px; font-weight: 800; color: #1E1B4B; }
      .child-meta { font-size: 12px; color: #6B7280; margin-top: 2px; }
      .child-date { font-size: 11px; color: #9CA3AF; margin-top: 1px; }

      /* ── SECTION LABEL ── */
      .section-label {
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 1.5px;
        text-transform: uppercase;
        color: #6D28D9;
        margin-bottom: 6px;
        padding-bottom: 4px;
        border-bottom: 1.5px solid #EDE9FE;
      }

      /* ── STATUS CARDS ── */
      .status-card {
        background: #F9FAFB;
        border-radius: 10px;
        padding: 10px 12px;
        border-left: 3.5px solid;
      }
      .status-card .lbl {
        font-size: 10px;
        color: #9CA3AF;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-bottom: 3px;
      }
      .status-card .val {
        font-size: 17px;
        font-weight: 800;
      }

      /* ── DIAGNOSIS ── */
      .diagnosis-box {
        background: #EDE9FE;
        border-radius: 10px;
        padding: 10px 14px;
        margin-bottom: 8px;
      }
      .diag-code {
        font-size: 9px; font-weight: 700;
        color: #6D28D9; letter-spacing: 1px; margin-bottom: 2px;
      }
      .diag-name {
        font-size: 14px; font-weight: 800; color: #4F46E5; margin-bottom: 4px;
      }
      .diag-desc { font-size: 11px; color: #4B5563; line-height: 1.5; }

      /* CF Bar */
      .cf-row {
        display: flex; justify-content: space-between;
        align-items: center; margin-bottom: 5px;
      }
      .cf-label { font-size: 12px; color: #6B7280; }
      .cf-val { font-size: 20px; font-weight: 800; color: #4F46E5; }
      .progress-bg {
        background: #E5E7EB; border-radius: 6px;
        height: 8px; overflow: hidden;
      }
      .progress-fill { height: 100%; border-radius: 6px; }

      /* ── STATS ── */
      .stats-grid { display: flex; gap: 8px; }
      .stat-box {
        flex: 1; background: #F9FAFB;
        border-radius: 10px; padding: 8px 6px;
        text-align: center;
      }
      .stat-icon { font-size: 18px; margin-bottom: 3px; }
      .stat-num { font-size: 20px; font-weight: 800; color: #1E1B4B; }
      .stat-lbl { font-size: 10px; color: #9CA3AF; margin-top: 2px; }

      /* ── RECOMMENDATIONS ── */
      .rec-box {
        background: #F0FDF4;
        border-radius: 10px;
        padding: 10px 14px;
        border-left: 3.5px solid #22C55E;
      }
      .rec-text { font-size: 12px; color: #15803D; line-height: 1.7; }

      /* ── NOTE ── */
      .note-box {
        background: #FFFBEB;
        border-radius: 10px;
        padding: 8px 14px;
        border-left: 3.5px solid #F59E0B;
        flex-shrink: 0;
      }
      .note-title { font-size: 11px; font-weight: 700; color: #B45309; margin-bottom: 3px; }
      .note-text { font-size: 10.5px; color: #78350F; line-height: 1.6; }

      /* ── FOOTER ── */
      .footer {
        background: #1E1B4B;
        padding: 8px 24px;
        color: white;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-shrink: 0;
      }
      .footer-app { font-size: 12px; font-weight: 700; opacity: 0.9; }
      .footer-note { font-size: 10px; opacity: 0.45; margin-top: 1px; }
      .footer-page { font-size: 11px; opacity: 0.55; }
    </style>
  </head>
  <body>
  <div class="page">

    <!-- HEADER -->
    <div class="header">
      <div class="header-left">
        <div class="app-label">Laporan Skrining</div>
        <div class="title">Hasil Deteksi Diskalkulia</div>
        <div class="badge">DOKUMEN RESMI</div>
      </div>
      <div class="header-right">
        <div>${formatDate(data.test_date)}</div>
        <div class="id">ID #${data.id}</div>
      </div>
    </div>

    <!-- BODY -->
    <div class="body">

      <!-- Child Info -->
      <div class="child-card">
        <div class="avatar">${data.child.gender === "laki-laki" ? "👦" : "👧"}</div>
        <div>
          <div class="child-name">${data.child.name}</div>
          <div class="child-meta">
            ${data.child.age} tahun &nbsp;·&nbsp;
            ${data.child.gender === "laki-laki" ? "Laki-laki" : "Perempuan"}
          </div>
          <div class="child-date">${formatDate(data.test_date)}</div>
        </div>
      </div>

      <!-- ROW 1: Status + Diagnosis -->
      <div class="row">

        <!-- Status -->
        <div class="col" style="max-width: 38%;">
          <div class="section-label">Status Skrining</div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <div class="status-card" style="border-color: ${riskColor}">
              <div class="lbl">Tingkat Risiko</div>
              <div class="val" style="color: ${riskColor}">${data.risk_level}</div>
            </div>
            <div class="status-card" style="border-color: ${statusColor}">
              <div class="lbl">Kategori</div>
              <div class="val" style="color: ${statusColor}">${data.result_status}</div>
            </div>
          </div>
        </div>

        <!-- Diagnosis + CF -->
        <div class="col">
          <div class="section-label">Jenis Diskalkulia Terdeteksi</div>
          <div class="diagnosis-box">
            <div class="diag-code">${data.jenis_diskalkulia.code}</div>
            <div class="diag-name">${data.jenis_diskalkulia.name}</div>
            ${
              data.jenis_diskalkulia.description
                ? `<div class="diag-desc">${data.jenis_diskalkulia.description}</div>`
                : ""
            }
          </div>
          <div class="cf-row">
            <span class="cf-label">Certainty Factor</span>
            <span class="cf-val">${data.cf_percentage.toFixed(0)}%</span>
          </div>
          <div class="progress-bg">
            <div class="progress-fill"
              style="width:${progressWidth}%; background: linear-gradient(90deg, ${riskColor}, #7C3AED);">
            </div>
          </div>
        </div>
      </div>

      <!-- ROW 2: Stats -->
      <div>
        <div class="section-label">Statistik Jawaban</div>
        <div class="stats-grid">
          <div class="stat-box">
            <div class="stat-icon">📋</div>
            <div class="stat-num">${data.total_questions}</div>
            <div class="stat-lbl">Total Soal</div>
          </div>
          <div class="stat-box">
            <div class="stat-icon">✅</div>
            <div class="stat-num">${data.yes_answers}</div>
            <div class="stat-lbl">Jawaban Ya</div>
          </div>
          <div class="stat-box">
            <div class="stat-icon">❌</div>
            <div class="stat-num">${data.total_questions - data.yes_answers}</div>
            <div class="stat-lbl">Jawaban Tidak</div>
          </div>
          <div class="stat-box">
            <div class="stat-icon">🔍</div>
            <div class="stat-num">${data.matched_symptoms_count}</div>
            <div class="stat-lbl">Gejala Cocok</div>
          </div>
        </div>
      </div>

      <!-- ROW 3: Rekomendasi -->
      <div>
        <div class="section-label">Rekomendasi Tindak Lanjut</div>
        <div class="rec-box">
          <div class="rec-text">${data.recommendations}</div>
        </div>
      </div>

      <!-- Note -->
      <div class="note-box">
        <div class="note-title">⚠️ Catatan Penting</div>
        <div class="note-text">
          Hasil skrining ini merupakan indikasi awal dan bukan diagnosis pasti.
          Untuk diagnosis akurat diperlukan pemeriksaan oleh profesional kesehatan
          (dokter spesialis anak, psikolog, atau terapis anak berkebutuhan khusus).
        </div>
      </div>

    </div><!-- end body -->

    <!-- FOOTER -->
    <div class="footer">
      <div>
        <div class="footer-app">Aplikasi Deteksi Diskalkulia</div>
        <div class="footer-note">Dokumen ini digenerate secara otomatis oleh sistem</div>
      </div>
      <div class="footer-page">Halaman 1 / 1</div>
    </div>

  </div>
  </body>
  </html>`;
  };

  const handleExportPdf = async () => {
    if (!result) return;
    try {
      setExporting(true);
      const html = generatePdfHtml(result);
      const { uri } = await Print.printToFileAsync({
        html: generatePdfHtml(result),
        base64: false,
      });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          mimeType: "application/pdf",
          dialogTitle: `Laporan ${result.child.name}`,
          UTI: "com.adobe.pdf",
        });
      } else {
        Alert.alert("Berhasil", `PDF tersimpan di: ${uri}`);
      }
    } catch (err) {
      console.error("Export PDF error:", err);
      Alert.alert("Gagal", "Tidak dapat membuat PDF. Coba lagi.");
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Memuat hasil tes...</Text>
      </View>
    );
  }

  if (!result) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
        <Text style={styles.errorText}>Data hasil tes tidak ditemukan</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.replace("/(tabs)")}
        >
          <Text style={styles.backButtonText}>Kembali ke Beranda</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          onPress={() => router.replace("/(tabs)")}
          style={styles.headerButton}
        >
          <Ionicons name="close" size={26} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hasil Skrining</Text>
        <TouchableOpacity
          onPress={handleExportPdf}
          style={styles.headerButton}
          disabled={exporting}
        >
          {exporting ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Ionicons name="share-outline" size={24} color="#FFF" />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
      >
        {/* Child Info Card */}
        <View style={styles.childCard}>
          <View style={styles.avatarCircle}>
            <Ionicons
              name={result.child.gender === "laki-laki" ? "male" : "female"}
              size={28}
              color="#FFF"
            />
          </View>
          <View style={styles.childInfo}>
            <Text style={styles.childName}>{result.child.name}</Text>
            <Text style={styles.childMeta}>
              {result.child.age} tahun ·{" "}
              {result.child.gender === "laki-laki" ? "Laki-laki" : "Perempuan"}
            </Text>
            <Text style={styles.testDate}>{formatDate(result.test_date)}</Text>
          </View>
        </View>

        {/* Status Cards */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Status Hasil Skrining</Text>
        </View>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusCard,
              { borderTopColor: getRiskColor(result.risk_level) },
            ]}
          >
            <Ionicons
              name={getRiskIcon(result.risk_level) as any}
              size={22}
              color={getRiskColor(result.risk_level)}
            />
            <Text style={styles.statusCardLabel}>Tingkat Risiko</Text>
            <Text
              style={[
                styles.statusCardValue,
                { color: getRiskColor(result.risk_level) },
              ]}
            >
              {result.risk_level}
            </Text>
          </View>
          <View
            style={[
              styles.statusCard,
              { borderTopColor: getStatusColor(result.result_status) },
            ]}
          >
            <Ionicons
              name="shield-checkmark-outline"
              size={22}
              color={getStatusColor(result.result_status)}
            />
            <Text style={styles.statusCardLabel}>Kategori</Text>
            <Text
              style={[
                styles.statusCardValue,
                { color: getStatusColor(result.result_status) },
              ]}
            >
              {result.result_status}
            </Text>
          </View>
        </View>

        {/* Diagnosis Card */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="medical-outline" size={20} color="#4F46E5" />
            <Text style={styles.cardTitle}>Jenis Diskalkulia Terdeteksi</Text>
          </View>

          <View style={styles.diagnosisBox}>
            <Text style={styles.diagnosisCode}>
              {result.jenis_diskalkulia.code}
            </Text>
            <Text style={styles.diagnosisName}>
              {result.jenis_diskalkulia.name}
            </Text>
            {result.jenis_diskalkulia.description ? (
              <Text style={styles.diagnosisDesc}>
                {result.jenis_diskalkulia.description}
              </Text>
            ) : null}
          </View>

          <View style={styles.cfRow}>
            <Text style={styles.cfLabel}>Certainty Factor</Text>
            <Text
              style={[
                styles.cfValue,
                { color: getRiskColor(result.risk_level) },
              ]}
            >
              {result.cf_percentage.toFixed(0)}%
            </Text>
          </View>
          <View style={styles.progressBg}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(result.cf_percentage, 100)}%` as any,
                  backgroundColor: getRiskColor(result.risk_level),
                },
              ]}
            />
          </View>
        </View>

        {/* Stats Card */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="bar-chart-outline" size={20} color="#4F46E5" />
            <Text style={styles.cardTitle}>Statistik Jawaban</Text>
          </View>
          <View style={styles.statsGrid}>
            {[
              {
                icon: "list-outline",
                color: "#4F46E5",
                value: result.total_questions,
                label: "Total Soal",
              },
              {
                icon: "checkmark-circle-outline",
                color: "#22C55E",
                value: result.yes_answers,
                label: "Jawaban Ya",
              },
              {
                icon: "close-circle-outline",
                color: "#EF4444",
                value: result.total_questions - result.yes_answers,
                label: "Jawaban Tidak",
              },
              {
                icon: "layers-outline",
                color: "#F59E0B",
                value: result.matched_symptoms_count,
                label: "Gejala Cocok",
              },
            ].map((s, i) => (
              <View key={i} style={styles.statItem}>
                <Ionicons name={s.icon as any} size={22} color={s.color} />
                <Text style={[styles.statValue, { color: s.color }]}>
                  {s.value}
                </Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Recommendations Card */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="bulb-outline" size={20} color="#4F46E5" />
            <Text style={styles.cardTitle}>Rekomendasi Tindak Lanjut</Text>
          </View>
          <Text style={styles.recommendationText}>
            {result.recommendations}
          </Text>
        </View>

        {/* Note Card */}
        <View style={styles.noteCard}>
          <View style={styles.noteHeader}>
            <Ionicons name="information-circle" size={22} color="#F59E0B" />
            <Text style={styles.noteTitle}>Catatan Penting</Text>
          </View>
          <Text style={styles.noteText}>
            Hasil skrining ini merupakan indikasi awal dan bukan diagnosis
            pasti. Untuk diagnosis yang akurat, diperlukan pemeriksaan lengkap
            oleh profesional kesehatan (dokter spesialis anak, psikolog, atau
            terapis anak berkebutuhan khusus).
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={styles.pdfButton}
            onPress={handleExportPdf}
            disabled={exporting}
          >
            {exporting ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Ionicons name="document-text-outline" size={20} color="#FFF" />
            )}
            <Text style={styles.pdfButtonText}>
              {exporting ? "Membuat PDF..." : "Simpan sebagai PDF"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.homeButton}
            onPress={() => router.replace("/(tabs)")}
          >
            <Ionicons name="home-outline" size={20} color="#4F46E5" />
            <Text style={styles.homeButtonText}>Kembali ke Beranda</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F7FF" },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8F7FF",
  },
  loadingText: { marginTop: 12, fontSize: 15, color: "#6B7280" },

  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#F8F7FF",
  },
  errorText: {
    fontSize: 16,
    color: "#EF4444",
    textAlign: "center",
    marginTop: 16,
    marginBottom: 24,
  },

  // Header
  header: {
    backgroundColor: "#4F46E5",
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#FFF" },

  content: { flex: 1 },

  // Child Card
  childCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    marginHorizontal: SCREEN_WIDTH * 0.04,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    gap: 14,
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  avatarCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
  },
  childInfo: { flex: 1 },
  childName: { fontSize: 18, fontWeight: "800", color: "#1E1B4B" },
  childMeta: { fontSize: 13, color: "#6B7280", marginTop: 3 },
  testDate: { fontSize: 12, color: "#9CA3AF", marginTop: 2 },

  // Section Header
  sectionHeader: {
    marginHorizontal: SCREEN_WIDTH * 0.04,
    marginTop: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#4F46E5",
    letterSpacing: 0.5,
  },

  // Status Row
  statusRow: {
    flexDirection: "row",
    marginHorizontal: SCREEN_WIDTH * 0.04,
    gap: 12,
    marginBottom: 4,
  },
  statusCard: {
    flex: 1,
    backgroundColor: "#FFF",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 6,
    borderTopWidth: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  statusCardLabel: {
    fontSize: 11,
    color: "#9CA3AF",
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  statusCardValue: { fontSize: 16, fontWeight: "800" },

  // Card
  card: {
    backgroundColor: "#FFF",
    marginHorizontal: SCREEN_WIDTH * 0.04,
    marginTop: 14,
    padding: 18,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  cardTitle: { fontSize: 15, fontWeight: "700", color: "#1E1B4B" },

  // Diagnosis
  diagnosisBox: {
    backgroundColor: "#EDE9FE",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  diagnosisCode: {
    fontSize: 11,
    fontWeight: "700",
    color: "#6D28D9",
    letterSpacing: 1,
    marginBottom: 4,
  },
  diagnosisName: {
    fontSize: 17,
    fontWeight: "800",
    color: "#4F46E5",
    marginBottom: 6,
  },
  diagnosisDesc: { fontSize: 13, color: "#4B5563", lineHeight: 20 },

  // CF
  cfRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  cfLabel: { fontSize: 13, color: "#6B7280" },
  cfValue: { fontSize: 22, fontWeight: "800" },
  progressBg: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 4 },

  // Stats
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statItem: {
    width: (SCREEN_WIDTH * 0.92 - 46 - 10) / 2,
    backgroundColor: "#F8F7FF",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    gap: 4,
  },
  statValue: { fontSize: 22, fontWeight: "800" },
  statLabel: { fontSize: 11, color: "#9CA3AF", textAlign: "center" },

  // Recommendation
  recommendationText: { fontSize: 14, color: "#374151", lineHeight: 22 },

  // Note
  noteCard: {
    backgroundColor: "#FFFBEB",
    marginHorizontal: SCREEN_WIDTH * 0.04,
    marginTop: 14,
    padding: 16,
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#F59E0B",
  },
  noteHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  noteTitle: { fontSize: 14, fontWeight: "700", color: "#B45309" },
  noteText: { fontSize: 13, color: "#78350F", lineHeight: 20 },

  // Actions
  actionContainer: {
    marginHorizontal: SCREEN_WIDTH * 0.04,
    marginTop: 20,
    gap: 12,
  },
  pdfButton: {
    flexDirection: "row",
    backgroundColor: "#4F46E5",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  pdfButtonText: { color: "#FFF", fontSize: 15, fontWeight: "700" },
  homeButton: {
    flexDirection: "row",
    backgroundColor: "#EDE9FE",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
    borderColor: "#7C3AED",
  },
  homeButtonText: { color: "#4F46E5", fontSize: 15, fontWeight: "700" },

  backButton: {
    backgroundColor: "#4F46E5",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  backButtonText: { color: "#FFF", fontSize: 15, fontWeight: "600" },
});
