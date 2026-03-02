import React, { useRef, useEffect } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Dimensions,
  Animated,
} from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const steps = [
  {
    number: "01",
    icon: "📱",
    title: "Buka Aplikasi",
    desc: "Jalankan aplikasi dan masuk ke halaman utama deteksi diskalkulia.",
    color: "#4F46E5",
  },
  {
    number: "02",
    icon: "👤",
    title: "Input Data Anak",
    desc: "Masukkan informasi dasar seperti nama, usia, dan kelas.",
    color: "#7C3AED",
  },
  {
    number: "03",
    icon: "📝",
    title: "Mulai Tes",
    desc: "Kerjakan serangkaian soal matematika yang disesuaikan usia.",
    color: "#2563EB",
  },
  {
    number: "04",
    icon: "🔍",
    title: "Analisis Jawaban",
    desc: "Sistem menganalisis pola kesalahan dan waktu pengerjaan.",
    color: "#0891B2",
  },
  {
    number: "05",
    icon: "📊",
    title: "Hasil Deteksi",
    desc: "Lihat laporan lengkap tingkat risiko diskalkulia.",
    color: "#059669",
  },
  {
    number: "06",
    icon: "💡",
    title: "Rekomendasi",
    desc: "Dapatkan saran dan langkah intervensi yang tepat.",
    color: "#D97706",
  },
];

function StepCard({ step, index }: { step: typeof steps[0]; index: number }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay: index * 100,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        delay: index * 100,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.stepCard,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <View
        style={[styles.stepIconWrap, { backgroundColor: step.color + "18" }]}
      >
        <Text style={styles.stepEmoji}>{step.icon}</Text>
      </View>
      <View style={styles.stepContent}>
        <View style={styles.stepHeader}>
          <Text style={[styles.stepNumber, { color: step.color }]}>
            {step.number}
          </Text>
          <Text style={styles.stepTitle}>{step.title}</Text>
        </View>
        <Text style={styles.stepDesc}>{step.desc}</Text>
      </View>
      <View style={[styles.stepDot, { backgroundColor: step.color }]} />
    </Animated.View>
  );
}

export default function FlowchartScreen() {
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <Animated.View style={[styles.header, { opacity: headerAnim }]}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>PANDUAN PENGGUNAAN</Text>
        </View>
        <Text style={styles.title}>Alur Aplikasi{"\n"}Deteksi Diskalkulia</Text>
        <Text style={styles.subtitle}>
          Ikuti langkah-langkah berikut untuk mendapatkan hasil deteksi yang
          akurat
        </Text>
      </Animated.View>

      {/* Flowchart Image */}
      <View style={styles.imageCard}>
        <View style={styles.imageCardHeader}>
          <View style={styles.dot} />
          <View style={[styles.dot, { backgroundColor: "#FBBF24" }]} />
          <View style={[styles.dot, { backgroundColor: "#34D399" }]} />
          <Text style={styles.imageCardLabel}>Diagram Alur Sistem</Text>
        </View>
        <Image
          source={require("../../assets/images/flowchart.jpeg")}
          style={styles.image}
          resizeMode="contain"
        />
      </View>

      {/* Steps Section */}
      <View style={styles.stepsSection}>
        <Text style={styles.sectionTitle}>Langkah Penggunaan</Text>
        <View style={styles.connector} />
        {steps.map((step, index) => (
          <StepCard key={step.number} step={step} index={index} />
        ))}
      </View>

      {/* Footer Note */}
      <View style={styles.footerNote}>
        <Text style={styles.footerIcon}>ℹ️</Text>
        <Text style={styles.footerText}>
          Pastikan koneksi internet stabil saat melakukan tes untuk hasil
          analisis yang optimal.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F8F7FF",
    paddingBottom: 40,
  },

  // Header
  header: {
    paddingHorizontal: SCREEN_WIDTH * 0.06,
    paddingTop: 24,
    paddingBottom: 8,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#EDE9FE",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 12,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#6D28D9",
    letterSpacing: 1.2,
  },
  title: {
    fontSize: Math.min(SCREEN_WIDTH * 0.075, 30),
    fontWeight: "800",
    color: "#1E1B4B",
    lineHeight: Math.min(SCREEN_WIDTH * 0.09, 38),
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 20,
    marginBottom: 20,
  },

  // Image Card
  imageCard: {
    marginHorizontal: SCREEN_WIDTH * 0.05,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
    marginBottom: 28,
  },
  imageCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#F9FAFB",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#FC6058",
  },
  imageCardLabel: {
    marginLeft: 8,
    fontSize: 11,
    color: "#9CA3AF",
    fontWeight: "500",
    letterSpacing: 0.5,
  },
  image: {
    width: "100%",
    height: SCREEN_WIDTH * 0.85,
  },

  // Steps
  stepsSection: {
    paddingHorizontal: SCREEN_WIDTH * 0.05,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1E1B4B",
    marginBottom: 4,
  },
  connector: {
    width: 36,
    height: 3,
    backgroundColor: "#6D28D9",
    borderRadius: 2,
    marginBottom: 20,
  },
  stepCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    gap: 12,
  },
  stepIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  stepEmoji: {
    fontSize: 22,
  },
  stepContent: {
    flex: 1,
  },
  stepHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 3,
  },
  stepNumber: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1E1B4B",
  },
  stepDesc: {
    fontSize: 12,
    color: "#6B7280",
    lineHeight: 18,
  },
  stepDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  // Footer
  footerNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginHorizontal: SCREEN_WIDTH * 0.05,
    marginTop: 8,
    backgroundColor: "#EDE9FE",
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  footerIcon: {
    fontSize: 16,
  },
  footerText: {
    flex: 1,
    fontSize: 12,
    color: "#5B21B6",
    lineHeight: 18,
  },
});
