import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import authService from "../services/authService";
import childService from "../services/childService";

export default function HomeScreen() {
  const [user, setUser] = useState<any>(null);
  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Check token first
      const token = await AsyncStorage.getItem("token");
      console.log("🔐 Token exists:", !!token);

      if (!token) {
        console.log("❌ No token found, redirecting to welcome");
        router.replace("/WelcomeScreen");
        return;
      }

      const currentUser = await authService.getCurrentUser();
      console.log("👤 Current user:", currentUser);

      if (!currentUser) {
        console.log("❌ No user found, redirecting to welcome");
        router.replace("/WelcomeScreen");
        return;
      }

      setUser(currentUser);

      console.log("📡 Fetching children data...");
      const childrenData = await childService.getChildren();
      console.log("📥 Children response:", childrenData);

      if (childrenData.success) {
        setChildren(
          Array.isArray(childrenData.data)
            ? childrenData.data
            : childrenData.data
              ? [childrenData.data]
              : [],
        );
      }
    } catch (error: any) {
      console.error("❌ Load data error:", error);
      console.error("Error details:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });

      // If 401 error, token expired or invalid
      if (error.response?.status === 401) {
        Alert.alert("Sesi Berakhir", "Silakan login kembali", [
          {
            text: "OK",
            onPress: async () => {
              await authService.logout();
              router.replace("/WelcomeScreen");
            },
          },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStartTest = () => {
    // Selalu arahkan ke halaman pemilihan anak
    router.push("/screens/TestScreen");
  };

  const handleLogout = async () => {
    Alert.alert("Logout", "Apakah Anda yakin ingin keluar?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await authService.logout();
          router.replace("/WelcomeScreen");
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Selamat Datang,</Text>
          <Text style={styles.userName}>{user?.name || "User"}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>📚 Apa itu Diskalkulia?</Text>
        <Text style={styles.infoText}>
          Diskalkulia adalah gangguan belajar spesifik yang menyebabkan
          kesulitan memahami konsep dan keterampilan matematika dasar, seperti
          berhitung, memahami angka, pola, waktu, dan uang, meskipun
          kecerdasannya normal atau bahkan tinggi.
        </Text>
      </View>
      <View style={styles.menuGrid}>
        <TouchableOpacity
          style={styles.menuCard}
          onPress={() => router.push("/screens/ChildrenScreen")}
        >
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>👤</Text>
          </View>
          <Text style={styles.menuTitle}>Profil Anak</Text>
          <Text style={styles.menuSubtitle}>
            {/* {children.length > 0 ? "Edit profil anak" : "Tambah profil anak"} */}
            Menambah, Hapus, dan Mengedit Data Anak
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuCard]} onPress={handleStartTest}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>📝</Text>
          </View>
          <Text style={styles.menuTitle}>Mulai Tes Diskalkulia</Text>
          <Text style={styles.menuSubtitle}>
            Jawab pertanyaan untuk mendeteksi gejala
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          onPress={() => router.push("/screens/HistoryScreen")}
        >
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>📊</Text>
          </View>
          <Text style={styles.menuTitle}>Riwayat Tes</Text>
          <Text style={styles.menuSubtitle}>Lihat hasil tes sebelumnya</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    backgroundColor: "#008C89",
    padding: 20,
    paddingTop: 60,
    paddingBottom: 30,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greeting: {
    color: "#FFF",
    fontSize: 16,
    opacity: 0.9,
  },
  userName: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 4,
  },
  logoutButton: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutText: {
    color: "#FFF",
    fontWeight: "600",
  },
  childCard: {
    backgroundColor: "#FFF",
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  childLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  childInfo: {
    marginTop: 4,
  },
  childName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  childDetail: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  menuGrid: {
    padding: 16,
    gap: 12,
  },
  menuCard: {
    backgroundColor: "#FFF",
    padding: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    width: 50,
    height: 50,
    backgroundColor: "rgba(0,0,0,0.05)",
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  icon: {
    fontSize: 24,
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  menuSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  infoCard: {
    backgroundColor: "#E3F2FD",
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#2196F3",
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1976D2",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: "#424242",
    lineHeight: 20,
  },
});
