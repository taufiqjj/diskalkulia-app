import childService, { Child } from "@/app/services/childService";
import { Picker } from "@react-native-picker/picker";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Home, User, BookOpen } from "lucide-react-native";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const ProfileFormScreen = () => {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleSubmit = async () => {
    try {
      // Validasi input
      const newErrors: { [key: string]: string } = {};

      if (!name) newErrors.name = "Nama wajib diisi";
      if (!age) newErrors.age = "Usia wajib diisi";
      if (!gender) newErrors.gender = "Jenis kelamin wajib dipilih";

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        Alert.alert("Error", "Harap isi semua field yang wajib diisi.");
        return;
      }

      // Validasi gender
      if (gender !== "laki-laki" && gender !== "perempuan") {
        Alert.alert(
          "Error",
          "Jenis kelamin harus 'laki-laki' atau 'perempuan'.",
        );
        return;
      }

      // Buat objek child
      const childData: Child = {
        name,
        age: parseInt(age),
        gender,
        parentPhone,
        address,
      };

      // Simpan child ke server
      const { success, message } = await childService.createChild(childData);

      if (success) {
        // Reset form
        setName("");
        setAge("");
        setGender("");
        setParentPhone("");
        setAddress("");
        setErrors({});

        Alert.alert("Sukses", "Profil anak berhasil ditambahkan.");
      } else {
        Alert.alert(
          "Error",
          message || "Terjadi kesalahan saat menyimpan profil anak.",
        );
      }
    } catch (error) {
      console.error("Error creating child:", error);
      Alert.alert("Error", "Terjadi kesalahan saat menyimpan profil anak.");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header with Gradient */}
        <LinearGradient
          colors={["#4F46E5", "#7C3AED"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Tambah Profil Anak</Text>
          <Text style={styles.headerSubtitle}>
            Lengkapi informasi anak Anda di bawah ini
          </Text>
        </LinearGradient>

        {/* Form Container */}
        <View style={styles.formContainer}>
          {/* Nama Anak */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Nama Anak <Text style={styles.required}>*</Text>
            </Text>
            <View
              style={[styles.inputWrapper, errors.name && styles.inputError]}
            >
              <Text style={styles.icon}>👤</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan nama anak"
                placeholderTextColor="#9CA3AF"
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (errors.name) {
                    setErrors({ ...errors, name: "" });
                  }
                }}
              />
            </View>
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>

          {/* Usia dan Jenis Kelamin - Row */}
          <View style={styles.rowContainer}>
            {/* Usia */}
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>
                Usia Anak <Text style={styles.required}>*</Text>
              </Text>
              <View
                style={[styles.inputWrapper, errors.age && styles.inputError]}
              >
                <Text style={styles.icon}>📅</Text>
                <TextInput
                  style={styles.input}
                  placeholder="5"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  value={age}
                  onChangeText={(text) => {
                    const numericAge = parseInt(text);

                    if (text === "") {
                      setAge("");
                    } else if (!isNaN(numericAge) && numericAge <= 18) {
                      setAge(text);
                    } else if (numericAge > 18) {
                      Alert.alert("Batas Usia", "Usia anak maksimal 18 tahun.");
                    }

                    if (errors.age) {
                      setErrors({ ...errors, age: "" });
                    }
                  }}
                />
              </View>
              {errors.age && <Text style={styles.errorText}>{errors.age}</Text>}
            </View>

            {/* Jenis Kelamin */}
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>
                Jenis Kelamin <Text style={styles.required}>*</Text>
              </Text>
              <View
                style={[
                  styles.pickerWrapper,
                  errors.gender && styles.inputError,
                ]}
              >
                <Picker
                  selectedValue={gender}
                  onValueChange={(itemValue) => {
                    setGender(itemValue);
                    if (errors.gender) {
                      setErrors({ ...errors, gender: "" });
                    }
                  }}
                  style={styles.picker}
                >
                  <Picker.Item label="Pilih" value="" />
                  <Picker.Item label="Laki-laki" value="laki-laki" />
                  <Picker.Item label="Perempuan" value="perempuan" />
                </Picker>
              </View>
              {errors.gender && (
                <Text style={styles.errorText}>{errors.gender}</Text>
              )}
            </View>
          </View>

          {/* Nomor Telepon */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nomor Telepon Orang Tua</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.icon}>📞</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: 08123456789"
                placeholderTextColor="#9CA3AF"
                keyboardType="phone-pad"
                value={parentPhone}
                onChangeText={setParentPhone}
              />
            </View>
          </View>

          {/* Alamat */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Alamat</Text>
            <View style={styles.textAreaWrapper}>
              <Text style={styles.iconTop}>📍</Text>
              <TextInput
                style={styles.textArea}
                placeholder="Masukkan alamat lengkap"
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={4}
                value={address}
                onChangeText={setAddress}
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Submit Button */}
          <Pressable
            onPress={handleSubmit}
            style={({ pressed }) => [
              styles.submitButton,
              pressed && styles.submitButtonPressed,
            ]}
          >
            <LinearGradient
              colors={["#4F46E5", "#7C3AED"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientButton}
            >
              <Text style={styles.submitButtonText}>Simpan Profil Anak</Text>
            </LinearGradient>
          </Pressable>

          {/* Info Text */}
          <Text style={styles.infoText}>
            <Text style={styles.required}>* </Text>
            Wajib diisi
          </Text>

          {/* Tips Card */}
          <View style={styles.tipsCard}>
            <Text style={styles.tipsText}>
              💡 <Text style={styles.tipsBold}>Tips:</Text> Pastikan semua
              informasi yang dimasukkan sudah benar sebelum menyimpan.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 32,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 15,
    color: "#E0E7FF",
  },
  formContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -16,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 40,
    flex: 1,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  required: {
    color: "#EF4444",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
  },
  inputError: {
    borderColor: "#EF4444",
  },
  icon: {
    fontSize: 20,
    marginRight: 8,
  },
  iconTop: {
    fontSize: 20,
    position: "absolute",
    top: 12,
    left: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: "#111827",
  },
  textAreaWrapper: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingLeft: 40,
    paddingRight: 12,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
  },
  textArea: {
    fontSize: 16,
    color: "#111827",
    minHeight: 80,
  },
  errorText: {
    fontSize: 12,
    color: "#EF4444",
    marginTop: 4,
  },
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  picker: {
    height: 50,
  },
  submitButton: {
    marginTop: 12,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  submitButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  gradientButton: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  infoText: {
    textAlign: "center",
    fontSize: 13,
    color: "#6B7280",
    marginTop: 16,
  },
  tipsCard: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
  },
  tipsText: {
    fontSize: 13,
    color: "#1E40AF",
    lineHeight: 20,
  },
  tipsBold: {
    fontWeight: "bold",
  },
});

export default ProfileFormScreen;
