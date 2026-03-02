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
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import authService from "../services/authService";
import childService from "../services/childService";

export default function ProfileScreen() {
  const [user, setUser] = useState<any>(null);
  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      if (!token) {
        router.replace("/WelcomeScreen");
        return;
      }

      const currentUser = await authService.getCurrentUser();

      if (!currentUser) {
        router.replace("/WelcomeScreen");
        return;
      }

      setUser(currentUser);

      const childrenData = await childService.getChildren();

      if (childrenData.success) {
        setChildren(
          Array.isArray(childrenData.data)
            ? childrenData.data
            : childrenData.data
            ? [childrenData.data]
            : []
        );
      }
    } catch (error: any) {
      console.error("❌ Load data error:", error);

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

  const handleEditProfile = () => {
    Alert.alert("Edit Profil", "Pilih tindakan", [
      {
        text: "Edit Data Pribadi",
        onPress: () => {
          // Navigate to edit personal data screen
          Alert.alert("Info", "Fitur edit data pribadi akan segera hadir");
        },
      },
      {
        text: "Ubah Password",
        onPress: () => {
          // Navigate to change password screen
          Alert.alert("Info", "Fitur ubah password akan segera hadir");
        },
      },
      {
        text: "Batal",
        style: "cancel",
      },
    ]);
  };

  // const handleDeleteChild = (childId: number, childName: string) => {
  //   Alert.alert(
  //     "Hapus Profil Anak",
  //     `Apakah Anda yakin ingin menghapus profil ${childName}?`,
  //     [
  //       {
  //         text: "Batal",
  //         style: "cancel",
  //       },
  //       {
  //         text: "Hapus",
  //         style: "destructive",
  //         onPress: async () => {
  //           try {
  //             // Call delete API
  //             // await childService.deleteChild(childId);
  //             Alert.alert("Sukses", "Profil anak berhasil dihapus");
  //             loadData(); // Reload data
  //           } catch (error) {
  //             Alert.alert("Error", "Gagal menghapus profil anak");
  //           }
  //         },
  //       },
  //     ]
  //   );
  // };

  const handleLogout = () => {
    Alert.alert("Logout", "Apakah Anda yakin ingin keluar?", [
      {
        text: "Batal",
        style: "cancel",
      },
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#008C89" />
        <Text style={styles.loadingText}>Memuat profil...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header with Gradient */}
      <LinearGradient
        colors={["#008C89", "#00A896"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </Text>
            </View>
          </View>
          <Text style={styles.userName}>{user?.name || "User"}</Text>
          <Text style={styles.userEmail}>{user?.email || ""}</Text>
        </View>
      </LinearGradient>

      {/* Profile Info Card */}
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{user?.email || "-"}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Nomor Telepon</Text>
            <Text style={styles.infoValue}>{user?.phone || "-"}</Text>
          </View>
        </View>

        {/* <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
          <Text style={styles.editButtonText}>✏️ Edit Profil</Text>
        </TouchableOpacity> */}
      </View>

      {/* Children Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>👶 Profil Anak</Text>
          {/* <TouchableOpacity
            onPress={() => router.push("/screens/ProfileFormScreen")}
          >
            <Text style={styles.addButton}>+ Tambah</Text>
          </TouchableOpacity> */}
        </View>

        {children.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>👶</Text>
            <Text style={styles.emptyTitle}>Belum Ada Profil Anak</Text>
            <Text style={styles.emptyText}>
              Tambahkan profil anak untuk mulai melakukan tes diskalkulia
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => router.push("/screens/ProfileFormScreen")}
            >
              <Text style={styles.emptyButtonText}>Tambah Profil Anak</Text>
            </TouchableOpacity>
          </View>
        ) : (
          children.map((child) => (
            <View key={child.id} style={styles.childCard}>
              <View style={styles.childHeader}>
                <View style={styles.childIcon}>
                  <Text style={styles.childIconText}>
                    {child.gender === "laki-laki" ? "👦" : "👧"}
                  </Text>
                </View>
                <View style={styles.childInfo}>
                  <Text style={styles.childName}>{child.name}</Text>
                  <Text style={styles.childDetail}>
                    {child.age} tahun •{" "}
                    {child.gender === "laki-laki" ? "Laki-laki" : "Perempuan"}
                  </Text>
                </View>
              </View>

              {(child.parentPhone || child.address) && (
                <View style={styles.childDetails}>
                  {child.parentPhone && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailIcon}>📞</Text>
                      <Text style={styles.detailText}>{child.parentPhone}</Text>
                    </View>
                  )}
                  {child.address && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailIcon}>📍</Text>
                      <Text style={styles.detailText}>{child.address}</Text>
                    </View>
                  )}
                </View>
              )}

              {/* <View style={styles.childActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => {
                    // Navigate to edit screen with child data
                    Alert.alert("Info", "Fitur edit akan segera hadir");
                  }}
                >
                  <Text style={styles.actionButtonText}>✏️ Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => handleDeleteChild(child.id, child.name)}
                >
                  <Text
                    style={[styles.actionButtonText, styles.deleteButtonText]}
                  >
                    🗑️ Hapus
                  </Text>
                </TouchableOpacity>
              </View> */}
            </View>
          ))
        )}
      </View>

      {/* Menu Options */}
      {/* <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚙️ Pengaturan</Text>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => Alert.alert("Info", "Fitur akan segera hadir")}
        >
          <Text style={styles.menuIcon}>🔔</Text>
          <Text style={styles.menuText}>Notifikasi</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => Alert.alert("Info", "Fitur akan segera hadir")}
        >
          <Text style={styles.menuIcon}>🔒</Text>
          <Text style={styles.menuText}>Privasi & Keamanan</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => Alert.alert("Info", "Fitur akan segera hadir")}
        >
          <Text style={styles.menuIcon}>ℹ️</Text>
          <Text style={styles.menuText}>Tentang Aplikasi</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => Alert.alert("Info", "Fitur akan segera hadir")}
        >
          <Text style={styles.menuIcon}>❓</Text>
          <Text style={styles.menuText}>Bantuan & FAQ</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
      </View> */}

      {/* Logout Button */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>🚪 Keluar dari Akun</Text>
        </TouchableOpacity>
      </View>

      {/* App Version */}
      <Text style={styles.versionText}>Versi 1.0.0</Text>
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
    backgroundColor: "#F5F5F5",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: "center",
  },
  headerContent: {
    alignItems: "center",
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  avatarText: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    margin: 16,
    marginTop: -20,
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  infoRow: {
    marginBottom: 16,
  },
  infoItem: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
    fontWeight: "600",
  },
  infoValue: {
    fontSize: 16,
    color: "#333",
  },
  editButton: {
    backgroundColor: "#008C89",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  editButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  addButton: {
    fontSize: 16,
    color: "#008C89",
    fontWeight: "600",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    padding: 32,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  emptyButton: {
    backgroundColor: "#008C89",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  childCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  childHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  childIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#F0F0F0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  childIconText: {
    fontSize: 24,
  },
  childInfo: {
    flex: 1,
  },
  childName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  childDetail: {
    fontSize: 14,
    color: "#666",
  },
  childDetails: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  detailIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  detailText: {
    fontSize: 14,
    color: "#666",
    flex: 1,
  },
  childActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flex: 1,
    backgroundColor: "#F0F0F0",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  deleteButton: {
    backgroundColor: "#FFEBEE",
  },
  deleteButtonText: {
    color: "#D32F2F",
  },
  menuItem: {
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  menuIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  menuArrow: {
    fontSize: 24,
    color: "#CCC",
  },
  logoutButton: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D32F2F",
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#D32F2F",
  },
  versionText: {
    textAlign: "center",
    fontSize: 12,
    color: "#999",
    marginBottom: 32,
  },
});
