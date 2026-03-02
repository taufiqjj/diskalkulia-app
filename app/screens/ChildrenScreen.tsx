import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../services/api";

interface Child {
  id: number;
  name: string;
  age: number;
  parent_phone: string;
  address: string;
  gender: string;
  createdAt: string;
}

export default function ChildrenScreen() {
  const router = useRouter();

  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    gender: "laki-laki",
    age: "",
    parent_phone: "",
    address: "",
  });

  useEffect(() => {
    loadChildren();
  }, []);

  const loadChildren = async () => {
    try {
      console.log("=== LOADING CHILDREN ===");
      const response = await api.get("/child");

      console.log("Response status:", response.status);
      console.log("Response data:", JSON.stringify(response.data, null, 2));

      if (response.data?.success && response.data?.data) {
        setChildren(response.data.data);
        console.log("✓ Loaded", response.data.data.length, "children");
      } else {
        setChildren([]);
      }
    } catch (error: any) {
      console.error("=== LOAD CHILDREN ERROR ===");
      console.error("Error:", error.message);

      if (error.response) {
        console.error("Response status:", error.response.status);
        console.error("Response data:", error.response.data);
      }

      let errorMessage = "Gagal memuat data anak";

      if (error.response?.status === 401) {
        errorMessage = "Sesi Anda telah berakhir. Silakan login kembali.";
        router.replace("/login");
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      Alert.alert("Error", errorMessage);
      setChildren([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadChildren();
  };

  const openAddModal = () => {
    setEditMode(false);
    setSelectedChild(null);
    setFormData({
      name: "",
      gender: "laki-laki",
      age: "",
      parent_phone: "",
      address: "",
    });
    setModalVisible(true);
  };

  const openEditModal = (child: Child) => {
    setEditMode(true);
    setSelectedChild(child);
    setFormData({
      name: child.name,
      gender: child.gender,
      age: String(child.age),
      parent_phone: String(child.parent_phone),
      address: child.address,
    });
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditMode(false);
    setSelectedChild(null);
    setFormData({
      name: "",
      gender: "laki-laki",
      age: "",
      parent_phone: "",
      address: "",
    });
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert("Error", "Nama anak harus diisi");
      return false;
    }

    if (!formData.age.trim()) {
      Alert.alert("Error", "Umur anak harus diisi");
      return false;
    }

    const age = Number(formData.age);

    if (isNaN(age) || age <= 0) {
      Alert.alert("Error", "Umur harus berupa angka yang valid");
      return false;
    }

    if (age > 18) {
      Alert.alert("Error", "Usia anak maksimal 18 tahun");
      return false;
    }

    return true;
  };

  const saveChild = async () => {
    if (!validateForm()) return;

    try {
      console.log("=== SAVING CHILD ===");
      console.log("Edit mode:", editMode);
      console.log("Form data:", formData);

      let response;

      if (editMode && selectedChild) {
        // Update existing child
        response = await api.put(`/child/${selectedChild.id}`, formData);
        console.log("✓ Child updated");
      } else {
        // Create new child
        response = await api.post("/child", formData);
        console.log("✓ Child created");
      }

      if (response.data?.success) {
        Alert.alert(
          "Berhasil",
          editMode
            ? "Data anak berhasil diperbarui"
            : "Data anak berhasil ditambahkan",
        );
        closeModal();
        loadChildren();
      } else {
        throw new Error(response.data?.message || "Gagal menyimpan data");
      }
    } catch (error: any) {
      console.error("=== SAVE CHILD ERROR ===");
      console.error("Error:", error.message);

      let errorMessage = "Gagal menyimpan data anak";

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      Alert.alert("Error", errorMessage);
    }
  };

  const deleteChild = (child: Child) => {
    Alert.alert(
      "Hapus Data Anak",
      `Apakah Anda yakin ingin menghapus data ${child.name}? Semua hasil tes terkait juga akan terhapus.`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            try {
              console.log("=== DELETING CHILD ===");
              console.log("Child ID:", child.id);

              const response = await api.delete(`/child/${child.id}`);

              if (response.data?.success) {
                Alert.alert("Berhasil", "Data anak berhasil dihapus");
                loadChildren();
              } else {
                throw new Error(response.data?.message || "Gagal menghapus");
              }
            } catch (error: any) {
              console.error("=== DELETE CHILD ERROR ===");
              console.error("Error:", error.message);

              Alert.alert(
                "Error",
                error.response?.data?.message ||
                  error.message ||
                  "Gagal menghapus data anak",
              );
            }
          },
        },
      ],
    );
  };

  const getGenderIcon = (gender: string) => {
    return gender?.toLowerCase() === "laki-laki" ? "male" : "female";
  };

  const getGenderColor = (gender: string) => {
    return gender?.toLowerCase() === "laki-laki" ? "#2196F3" : "#E91E63";
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Memuat data anak...</Text>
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
        <Text style={styles.headerTitle}>Data Anak</Text>
        <TouchableOpacity onPress={openAddModal} style={styles.addButton}>
          <Ionicons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {children.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={80} color="#CCC" />
            <Text style={styles.emptyTitle}>Belum Ada Data Anak</Text>
            <Text style={styles.emptyText}>
              Tambahkan data anak untuk memulai tes skrining diskalkulia.
            </Text>
            <TouchableOpacity style={styles.emptyButton} onPress={openAddModal}>
              <Ionicons name="add-circle-outline" size={20} color="#FFF" />
              <Text style={styles.emptyButtonText}>Tambah Anak</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Summary */}
            <View style={styles.summaryCard}>
              <Ionicons name="people" size={24} color="#2196F3" />
              <View style={styles.summaryInfo}>
                <Text style={styles.summaryValue}>{children.length}</Text>
                <Text style={styles.summaryLabel}>Total Anak</Text>
              </View>
            </View>

            {/* Children List */}
            {children.map((child) => (
              <View key={child.id} style={styles.childCard}>
                <View style={styles.childHeader}>
                  <View style={styles.childInfo}>
                    <Ionicons
                      name={getGenderIcon(child.gender)}
                      size={24}
                      color={getGenderColor(child.gender)}
                    />
                    <View style={styles.childTextInfo}>
                      <Text style={styles.childName}>{child.name}</Text>
                      <Text style={styles.childAge}>{child.age} tahun</Text>
                    </View>
                  </View>

                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.editButton}
                      onPress={() => openEditModal(child)}
                    >
                      <Ionicons
                        name="create-outline"
                        size={20}
                        color="#2196F3"
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={() => deleteChild(child)}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color="#f44336"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.childDetails}>
                  <View style={styles.detailRow}>
                    <Ionicons
                      name={getGenderIcon(child.gender)}
                      size={16}
                      color="#666"
                    />
                    <Text style={styles.detailText}>
                      {child.gender === "laki-laki" ? "Laki-laki" : "Perempuan"}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editMode ? "Edit Data Anak" : "Tambah Anak Baru"}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Nama Anak *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan nama anak"
                  value={formData.name}
                  onChangeText={(text) =>
                    setFormData({ ...formData, name: text })
                  }
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Umur</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan umur anak Max 18 Tahun"
                  value={formData.age}
                  onChangeText={(text) =>
                    setFormData({ ...formData, age: text })
                  }
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Nomor Hp orangtua</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan nomor HP orang tua"
                  value={formData.parent_phone}
                  onChangeText={(text) =>
                    setFormData({ ...formData, parent_phone: text })
                  }
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Alamat</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan alamat"
                  value={formData.address}
                  onChangeText={(text) =>
                    setFormData({ ...formData, address: text })
                  }
                />
              </View>

              {/* Jenis Kelamin */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Jenis Kelamin *</Text>
                <View style={styles.genderButtons}>
                  <TouchableOpacity
                    style={[
                      styles.genderButton,
                      formData.gender === "laki-laki" &&
                        styles.genderButtonActive,
                    ]}
                    onPress={() =>
                      setFormData({ ...formData, gender: "laki-laki" })
                    }
                  >
                    <Ionicons
                      name="male"
                      size={20}
                      color={
                        formData.gender === "laki-laki" ? "#FFF" : "#2196F3"
                      }
                    />
                    <Text
                      style={[
                        styles.genderButtonText,
                        formData.gender === "laki-laki" &&
                          styles.genderButtonTextActive,
                      ]}
                    >
                      Laki-laki
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.genderButton,
                      formData.gender === "perempuan" &&
                        styles.genderButtonActive,
                    ]}
                    onPress={() =>
                      setFormData({ ...formData, gender: "perempuan" })
                    }
                  >
                    <Ionicons
                      name="female"
                      size={20}
                      color={
                        formData.gender === "perempuan" ? "#FFF" : "#E91E63"
                      }
                    />
                    <Text
                      style={[
                        styles.genderButtonText,
                        formData.gender === "perempuan" &&
                          styles.genderButtonTextActive,
                      ]}
                    >
                      Perempuan
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>

            {/* Modal Footer */}
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={closeModal}
              >
                <Text style={styles.cancelButtonText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={saveChild}>
                <Text style={styles.saveButtonText}>
                  {editMode ? "Simpan Perubahan" : "Tambah Anak"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  addButton: {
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
  emptyButton: {
    flexDirection: "row",
    backgroundColor: "#2196F3",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    gap: 8,
  },
  emptyButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  summaryCard: {
    backgroundColor: "#FFF",
    marginHorizontal: 15,
    marginTop: 15,
    marginBottom: 10,
    padding: 20,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryInfo: {
    flex: 1,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  summaryLabel: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  childCard: {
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
  childHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  childInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  childTextInfo: {
    flex: 1,
  },
  childName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  childAge: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 8,
  },
  editButton: {
    backgroundColor: "#E3F2FD",
    padding: 8,
    borderRadius: 8,
  },
  deleteButton: {
    backgroundColor: "#FFEBEE",
    padding: 8,
    borderRadius: 8,
  },
  childDetails: {
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    paddingTop: 12,
    gap: 8,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: "#666",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  modalBody: {
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#FFF",
  },
  hint: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  genderButtons: {
    flexDirection: "row",
    gap: 12,
  },
  genderButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#DDD",
    backgroundColor: "#FFF",
  },
  genderButtonActive: {
    backgroundColor: "#2196F3",
    borderColor: "#2196F3",
  },
  genderButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  genderButtonTextActive: {
    color: "#FFF",
  },
  modalFooter: {
    flexDirection: "row",
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#DDD",
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
  },
  saveButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    backgroundColor: "#2196F3",
    alignItems: "center",
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFF",
  },
});
