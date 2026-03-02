import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const ArticlePage = () => {
  const [expandedIndex, setExpandedIndex] = useState(-1);
  const [activeCategory, setActiveCategory] = useState("all");

  const categories = [
    { id: "all", label: "Semua", icon: "📚" },
    { id: "types", label: "Jenis", icon: "📖" },
    { id: "symptoms", label: "Gejala", icon: "🔍" },
    { id: "tips", label: "Tips", icon: "💡" },
  ];

  const articles = [
    {
      id: 1,
      category: "types",
      title: "Developmental Diskalkulia",
      icon: "👶",
      summary:
        "Kesulitan memahami konsep bilangan dan operasi hitung sejak usia dini",
      content:
        'Diskalkulia sering disebut sebagai "math difficulty" karena berkaitan dengan kesulitan dalam memahami konsep bilangan dan operasi hitung. Di Indonesia, mata pelajaran matematika memiliki peran yang sangat penting dalam membangun kemampuan berpikir logis dan analitis siswa. Namun, peserta didik dengan diskalkulia sering mengalami hambatan dalam menguasai konsep dasar matematika, yang pada akhirnya berdampak pada rendahnya kemampuan berpikir kritis serta pemecahan masalah.\n\nDiskalkulia menggambarkan anak-anak dengan kekurangan kemampuan aritmatika. Anak dapat mengalami masalah dengan:\n• Memahami istilah matematika dasar atau operasi hitung seperti penjumlahan dan pengurangan\n• Memahami simbol matematika atau tabel perkalian\n• Menguasai konsep dasar bilangan\n\nGangguan belajar ini dapat mempengaruhi proses pembelajaran secara keseluruhan. Intervensi yang dapat dilakukan meliputi model psikoedukasi, model kognitif, model medis, model neuropsikologis, serta program pembelajaran individual dan berbagai media pembelajaran. Pemanfaatan teknologi juga menjadi area yang terus dikembangkan dalam penanganan diskalkulia.\n\nReferensi:\n• Fakhriya, S. D. Gangguan Belajar (Diskalkulia): Definisi dan Model Intervensi. Semanticscholar.\n• Ruslini, K. F., Lutfiyah, & Sulisawati, D. N. Identifikasi Diskalkulia Pada Anak Berkebutuhan Khusus Tunarungu Dalam Mengenal Bilangan. Jurnal Pendidikan Matematika.\n• Ramadhani, A. A., et al. (2023). Identifikasi Hambatan Akademik pada Anak dengan Disleksia dan Diskalkulia. Jurnal Maras.',
      readTime: "4 menit",
    },
    {
      id: 2,
      category: "types",
      title: "Diskalkulia Kuantitatif",
      icon: "🔢",
      summary: "Kesulitan dalam keterampilan menghitung dan mengkalkulasi",
      content:
        "Diskalkulia kuantitatif adalah kesulitan dalam keterampilan menghitung dan mengkalkulasi. Anak dengan jenis diskalkulia ini mengalami hambatan dalam melakukan perhitungan angka secara langsung, baik sederhana maupun kompleks.\n\nGejala umum:\n• Sulit melakukan perhitungan dasar secara akurat\n• Membutuhkan waktu lebih lama untuk menghitung\n• Sering membuat kesalahan dalam kalkulasi sederhana\n\nReferensi:\n• Patricia, F. A., & Zamzam, K. F. (2019). Diskalkulia (Kesulitan Matematika) Berdasarkan Gender Pada Siswa Sekolah Dasar Di Kota Malang. AKSIOMA: Jurnal Program Studi Pendidikan Matematika, 8(2), 288. https://doi.org/10.24127/ajpm.v8i2.2057",
      readTime: "2 menit",
    },
    {
      id: 3,
      category: "types",
      title: "Diskalkulia Kualitatif",
      icon: "➗",
      summary: "Kesulitan menguasai keterampilan operasi hitung dasar",
      content:
        "Diskalkulia kualitatif adalah kesulitan dalam menguasai keterampilan yang diperlukan untuk operasi hitung, melibatkan penjumlahan, pengurangan, perkalian, pembagian, dan akar kuadrat.\n\nGejala umum:\n• Sulit memahami konsep penjumlahan dan pengurangan\n• Kesulitan dalam perkalian dan pembagian\n• Tidak memahami cara kerja operasi akar kuadrat\n\nReferensi:\n• Patricia, F. A., & Zamzam, K. F. (2019). Diskalkulia (Kesulitan Matematika) Berdasarkan Gender Pada Siswa Sekolah Dasar Di Kota Malang. AKSIOMA: Jurnal Program Studi Pendidikan Matematika, 8(2), 288. https://doi.org/10.24127/ajpm.v8i2.2057",
      readTime: "2 menit",
    },
    {
      id: 4,
      category: "types",
      title: "Diskalkulia Intermediate",
      icon: "🔣",
      summary: "Ketidakmampuan mengoperasikan simbol dan bilangan besar",
      content:
        "Diskalkulia intermediate merupakan ketidakmampuan siswa untuk mengoperasikan simbol atau bilangan, terutama simbol matematika seperti <, >, +, -, ×, ÷, dan √. Kesulitan ini semakin terasa ketika bilangan yang digunakan lebih besar dari 100.000.000, di mana siswa membutuhkan bantuan untuk memanipulasi atau membacanya.\n\nGejala umum:\n• Tidak dapat memahami simbol perbandingan (<, >)\n• Kesulitan membaca bilangan yang sangat besar\n• Memerlukan bantuan untuk memanipulasi angka besar\n\nReferensi:\n• Patricia, F. A., & Zamzam, K. F. (2019). Diskalkulia (Kesulitan Matematika) Berdasarkan Gender Pada Siswa Sekolah Dasar Di Kota Malang. AKSIOMA: Jurnal Program Studi Pendidikan Matematika, 8(2), 288. https://doi.org/10.24127/ajpm.v8i2.2057",
      readTime: "2 menit",
    },
    {
      id: 5,
      category: "types",
      title: "Diskalkulia Verbal",
      icon: "🗣️",
      summary: "Dapat menulis bilangan namun tidak memahami maknanya",
      content:
        "Diskalkulia verbal adalah kondisi di mana anak dapat membaca dan menulis bilangan, tetapi tidak dapat memahami makna dari bilangan tersebut, tidak dapat mengingat nama bilangan, atau tidak dapat mengenali bilangan ketika diucapkan oleh orang lain.\n\nGejala umum:\n• Bisa menulis angka tetapi tidak memahami nilainya\n• Kesulitan mengenali bilangan saat diucapkan\n• Tidak dapat mengingat nama-nama bilangan\n\nReferensi:\n• Patricia, F. A., & Zamzam, K. F. (2019). Diskalkulia (Kesulitan Matematika) Berdasarkan Gender Pada Siswa Sekolah Dasar Di Kota Malang. AKSIOMA: Jurnal Program Studi Pendidikan Matematika, 8(2), 288. https://doi.org/10.24127/ajpm.v8i2.2057",
      readTime: "2 menit",
    },
    {
      id: 6,
      category: "types",
      title: "Diskalkulia Practognostic",
      icon: "⚖️",
      summary:
        "Kesulitan membandingkan dan memanipulasi bilangan secara praktis",
      content:
        "Diskalkulia practognostic adalah kesulitan dalam memanipulasi hal-hal secara matematis, misalnya membandingkan bilangan untuk melihat mana yang lebih kecil atau lebih besar. Anak juga mengalami kesulitan dalam bekerja dengan kuantitas, volume, atau persamaan secara praktis dalam kehidupan nyata.\n\nGejala umum:\n• Sulit membandingkan dua bilangan\n• Kesulitan memperkirakan kuantitas atau volume\n• Tidak dapat menerapkan konsep matematika dalam situasi nyata\n\nReferensi:\n• Patricia, F. A., & Zamzam, K. F. (2019). Diskalkulia (Kesulitan Matematika) Berdasarkan Gender Pada Siswa Sekolah Dasar Di Kota Malang. AKSIOMA: Jurnal Program Studi Pendidikan Matematika, 8(2), 288. https://doi.org/10.24127/ajpm.v8i2.2057",
      readTime: "2 menit",
    },
    {
      id: 7,
      category: "types",
      title: "Diskalkulia Leksikal",
      icon: "🔤",
      summary:
        "Bisa membaca digit tunggal namun sulit mengingat posisi dalam bilangan besar",
      content:
        "Diskalkulia leksikal adalah kondisi di mana anak dapat membaca digit tunggal, tetapi tidak dapat mengingat posisi atau tempat mereka dalam suatu bilangan yang lebih besar, sehingga menyulitkan pemahaman nilai tempat dan struktur bilangan.\n\nGejala umum:\n• Bisa membaca angka 1–9 namun bingung pada bilangan puluhan atau ratusan\n• Sulit memahami nilai tempat (satuan, puluhan, ratusan)\n• Sering salah membaca urutan digit dalam bilangan panjang\n\nReferensi:\n• Patricia, F. A., & Zamzam, K. F. (2019). Diskalkulia (Kesulitan Matematika) Berdasarkan Gender Pada Siswa Sekolah Dasar Di Kota Malang. AKSIOMA: Jurnal Program Studi Pendidikan Matematika, 8(2), 288. https://doi.org/10.24127/ajpm.v8i2.2057",
      readTime: "2 menit",
    },
    {
      id: 8,
      category: "types",
      title: "Diskalkulia Grafis",
      icon: "✏️",
      summary: "Kesulitan menulis simbol dan bilangan matematika",
      content:
        "Diskalkulia grafis adalah kesulitan siswa dalam menulis simbol dan bilangan matematika. Anak dengan jenis ini kesulitan untuk merepresentasikan angka dan simbol matematika secara tertulis meskipun mungkin memahaminya secara lisan.\n\nGejala umum:\n• Tulisan angka sering terbalik atau tidak terbaca\n• Kesulitan menulis simbol matematika dengan benar\n• Sulit menyalin soal atau bilangan dari papan tulis\n\nReferensi:\n• Patricia, F. A., & Zamzam, K. F. (2019). Diskalkulia (Kesulitan Matematika) Berdasarkan Gender Pada Siswa Sekolah Dasar Di Kota Malang. AKSIOMA: Jurnal Program Studi Pendidikan Matematika, 8(2), 288. https://doi.org/10.24127/ajpm.v8i2.2057",
      readTime: "2 menit",
    },
    {
      id: 9,
      category: "types",
      title: "Diskalkulia Indagnostik",
      icon: "🧠",
      summary: "Ketidakmampuan mengingat konsep matematika setelah dipelajari",
      content:
        "Diskalkulia indagnostik merupakan ketidakmampuan untuk mengingat ide atau konsep matematika setelah mempelajarinya. Meskipun anak telah diajarkan suatu konsep matematika, mereka cenderung cepat lupa dan tidak dapat mengaplikasikannya kembali.\n\nGejala umum:\n• Lupa konsep matematika yang baru diajarkan\n• Perlu diingatkan berulang kali untuk materi yang sama\n• Kesulitan menghubungkan konsep lama dengan materi baru\n\nReferensi:\n• Patricia, F. A., & Zamzam, K. F. (2019). Diskalkulia (Kesulitan Matematika) Berdasarkan Gender Pada Siswa Sekolah Dasar Di Kota Malang. AKSIOMA: Jurnal Program Studi Pendidikan Matematika, 8(2), 288. https://doi.org/10.24127/ajpm.v8i2.2057",
      readTime: "2 menit",
    },
    {
      id: 10,
      category: "types",
      title: "Diskalkulia Operasional",
      icon: "🧮",
      summary: "Kesulitan melakukan operasi dan perhitungan aritmatika",
      content:
        "Diskalkulia operasional adalah kesulitan dalam melakukan operasi dan perhitungan aritmatika. Anak memiliki masalah dalam melakukan perhitungan yang membutuhkan manipulasi angka dan simbol matematika, baik dalam soal sederhana maupun kompleks.\n\nGejala umum:\n• Kesulitan melakukan operasi hitung meski memahami konsepnya\n• Sering membuat kesalahan dalam langkah-langkah perhitungan\n• Sulit memanipulasi angka dan simbol secara bersamaan\n\nReferensi:\n• Patricia, F. A., & Zamzam, K. F. (2019). Diskalkulia (Kesulitan Matematika) Berdasarkan Gender Pada Siswa Sekolah Dasar Di Kota Malang. AKSIOMA: Jurnal Program Studi Pendidikan Matematika, 8(2), 288. https://doi.org/10.24127/ajpm.v8i2.2057",
      readTime: "2 menit",
    },
    {
      id: 11,
      category: "types",
      title: "Trauma-Induced Diskalkulia",
      icon: "💔",
      summary: "Diskalkulia yang dipicu oleh trauma psikologis atau emosional",
      content:
        "Trauma-induced diskalkulia adalah jenis diskalkulia yang disebabkan oleh trauma psikologis atau emosional. Orang yang memiliki diskalkulia termasuk dalam kelompok neurodivergen — istilah yang menggambarkan bagaimana otak setiap orang terbentuk dan berkembang dengan cara yang sepenuhnya unik.\n\nBagi penderita diskalkulia, otak mereka bekerja berbeda dari orang yang tidak memiliki gangguan yang memengaruhi cara kerja otaknya. Selain gejala yang berhubungan langsung dengan kemampuan berhitung, penderita juga dapat menunjukkan gejala emosional ketika menghadapi situasi yang melibatkan matematika.\n\nGejala emosional yang sering muncul:\n• Kecemasan (termasuk kecemasan saat ujian) atau bahkan panik\n• Kegelisahan, kemarahan, atau agresi (seperti tantrum pada anak-anak)\n• Rasa takut, termasuk fobia pergi ke sekolah\n• Gejala fisik seperti mual, muntah, keringat berlebihan, dan sakit perut\n\nReferensi:\n• Cleveland Clinic. Dyscalculia. https://my.clevelandclinic.org",
      readTime: "3 menit",
    },
    {
      id: 12,
      category: "types",
      title: "Symbolic Diskalkulia",
      icon: "🔣",
      summary:
        "Kesulitan memahami angka dan simbol matematika dalam kehidupan sehari-hari",
      content:
        "Symbolic diskalkulia terjadi ketika murid menghadapi tantangan besar dalam memahami angka dan simbol matematika. Mereka mungkin kesulitan memahami operasi dasar seperti penjumlahan, pengurangan, perkalian, dan pembagian.\n\nDiskalkulia jenis ini dapat memengaruhi kemampuan seseorang dalam menjalankan tugas matematika sehari-hari, seperti:\n• Menghitung uang saat berbelanja\n• Mengatur dan membaca waktu\n• Memperkirakan jarak atau ukuran\n\nKondisi ini menunjukkan betapa pentingnya pemahaman dan dukungan yang tepat bagi siswa yang menghadapinya, agar mereka tetap dapat berfungsi optimal dalam kehidupan sehari-hari.\n\nReferensi:\n• Jurnal Axioma: Jurnal Matematika dan Pembelajaran.",
      readTime: "2 menit",
    },
    {
      id: 13,
      category: "symptoms",
      title: "Tanda-Tanda Awal Diskalkulia",
      icon: "🔍",
      summary:
        "Mengenali tanda awal diskalkulia untuk intervensi yang tepat dan dini",
      content:
        'Mengenali tanda-tanda awal diskalkulia sangat penting untuk intervensi dini. Berikut adalah tanda-tanda yang perlu diperhatikan:\n\n• Gangguan Persepsi Visual\nKesulitan menghitung objek secara acak atau dalam jumlah banyak. Anak cenderung kurang teliti dan tidak urut saat memindai kelompok benda secara visual.\n\n• Diskalkulia Verbal\nTidak mengenal atau tidak dapat membaca nama bilangan seperti tiga, empat, atau lima. Anak harus menghafal berulang kali dan membutuhkan bantuan jari untuk menghubungkan nama, lambang, dan jumlah.\n\n• Gangguan Perhatian\nSulit fokus dan sering lupa — misalnya baru hafal nama bilangan lalu lupa jumlahnya, atau sebaliknya saat menghitung jumlah lalu lupa namanya.\n\n• Gangguan Asosiasi Visual-Motor\nKesulitan menyebutkan bilangan sambil menghitung benda secara bersamaan.\n\n• Kesulitan Mengenal Simbol Bilangan\nTidak dapat menghubungkan simbol angka (seperti "3") dengan makna kuantitas yang diwakilinya.\n\nReferensi:\n• Jurnal Pendidikan Matematika. Identifikasi Tanda-Tanda Diskalkulia pada Anak.',
      readTime: "3 menit",
    },
    // {
    //   id: 2,
    //   category: "types",
    //   title: "Acquired Diskalkulia",
    //   icon: "🧠",
    //   summary: "Diskalkulia yang terjadi setelah kerusakan otak",
    //   content:
    //     "Acquired diskalkulia adalah jenis diskalkulia yang terjadi setelah adanya kerusakan otak, seperti akibat stroke, cedera kepala, atau penyakit lainnya. Anak-anak dengan jenis diskalkulia ini biasanya sebelumnya telah memahami konsep matematika, tetapi kemudian mengalami kesulitan setelah mengalami cedera atau penyakit yang mempengaruhi kemampuan matematikanya.\n\nPenyebab umum:\n• Stroke\n• Cedera kepala traumatis\n• Tumor otak\n• Infeksi otak",
    //   readTime: "4 menit",
    // },
    // {
    //   id: 3,
    //   category: "types",
    //   title: "Trauma-Induced Diskalkulia",
    //   icon: "💔",
    //   summary: "Disebabkan oleh trauma psikologis atau emosional",
    //   content:
    //     "Trauma-induced diskalkulia adalah jenis diskalkulia yang disebabkan oleh trauma psikologis atau emosional. Anak-anak dengan jenis diskalkulia ini sering mengalami kesulitan dalam memproses informasi numerik atau melakukan operasi aritmatika setelah mengalami peristiwa traumatis yang terkait dengan matematika.\n\nFaktor pemicu:\n• Pengalaman negatif di kelas matematika\n• Tekanan berlebihan dari orang tua\n• Bullying terkait kemampuan matematika\n• Kegagalan berulang dalam tes",
    //   readTime: "3 menit",
    // },
    // {
    //   id: 4,
    //   category: "types",
    //   title: "Symbolic Diskalkulia",
    //   icon: "🔢",
    //   summary: "Kesulitan memahami simbol-simbol matematika",
    //   content:
    //     "Symbolic diskalkulia adalah jenis diskalkulia yang menyebabkan kesulitan dalam memahami dan menggunakan simbol-simbol matematika, seperti angka, operasi, dan notasi. Anak-anak dengan jenis diskalkulia ini sering mengalami masalah dalam menghubungkan simbol matematika dengan kuantitas yang sesuai.\n\nKarakteristik:\n• Sulit membedakan simbol (+, -, ×, ÷)\n• Kesulitan membaca angka dengan benar\n• Tidak memahami hubungan antar simbol\n• Sulit menginterpretasikan notasi matematika",
    //   readTime: "4 menit",
    // },
    // {
    //   id: 5,
    //   category: "symptoms",
    //   title: "Tanda-Tanda Awal Diskalkulia",
    //   icon: "⚠️",
    //   summary: "Gejala yang perlu diwaspadai sejak dini",
    //   content:
    //     "Mengenali tanda-tanda awal diskalkulia sangat penting untuk intervensi dini yang efektif.\n\nTanda-tanda pada anak usia dini:\n• Kesulitan menghitung benda\n• Tidak memahami konsep 'lebih banyak' atau 'lebih sedikit'\n• Sulit mengenali pola\n• Kesulitan membandingkan ukuran\n\nTanda-tanda pada usia sekolah:\n• Menghindari pelajaran matematika\n• Menggunakan jari untuk menghitung hal sederhana\n• Kesulitan membaca jam\n• Sulit memahami konsep uang",
    //   readTime: "5 menit",
    // },
    // {
    //   id: 6,
    //   category: "symptoms",
    //   title: "Dampak Diskalkulia pada Kehidupan Sehari-hari",
    //   icon: "🏠",
    //   summary: "Bagaimana diskalkulia mempengaruhi aktivitas harian",
    //   content:
    //     "Diskalkulia tidak hanya mempengaruhi kemampuan akademis, tetapi juga kehidupan sehari-hari anak.\n\nArea yang terpengaruh:\n• Kesulitan mengatur waktu\n• Sulit mengelola uang saku\n• Kesulitan mengikuti resep masakan\n• Sulit memahami skor dalam permainan\n• Kesulitan navigasi dan arah\n\nDampak sosial-emosional:\n• Rendahnya kepercayaan diri\n• Kecemasan matematika\n• Menghindari situasi yang melibatkan angka\n• Stres akademis",
    //   readTime: "4 menit",
    // },
    // {
    //   id: 7,
    //   category: "tips",
    //   title: "Strategi Belajar untuk Anak dengan Diskalkulia",
    //   icon: "🎯",
    //   summary: "Metode efektif membantu anak belajar matematika",
    //   content:
    //     "Ada berbagai strategi yang dapat membantu anak dengan diskalkulia untuk belajar matematika dengan lebih efektif.\n\nStrategi visual:\n• Gunakan manipulatif konkret (kubus, kelereng)\n• Buat diagram dan gambar\n• Gunakan warna untuk membedakan konsep\n• Visualisasikan soal cerita\n\nStrategi praktis:\n• Pecah tugas menjadi langkah kecil\n• Berikan waktu ekstra\n• Gunakan kalkulator untuk perhitungan kompleks\n• Praktik berulang dengan variasi\n• Hubungkan dengan kehidupan nyata",
    //   readTime: "6 menit",
    // },
    // {
    //   id: 8,
    //   category: "tips",
    //   title: "Peran Orang Tua dalam Mendukung Anak",
    //   icon: "👨‍👩‍👧",
    //   summary: "Cara orang tua dapat membantu anak dengan diskalkulia",
    //   content:
    //     "Dukungan orang tua sangat penting dalam membantu anak mengatasi tantangan diskalkulia.\n\nYang dapat dilakukan orang tua:\n• Bersabar dan memberikan dukungan emosional\n• Fokus pada kekuatan anak, bukan kelemahan\n• Berkomunikasi dengan guru\n• Gunakan game edukatif\n• Latihan matematika dalam konteks menyenangkan\n\nHindari:\n• Membandingkan dengan anak lain\n• Memberikan tekanan berlebihan\n• Menunjukkan frustrasi\n• Mengabaikan pencapaian kecil",
    //   readTime: "5 menit",
    // },
    // {
    //   id: 9,
    //   category: "tips",
    //   title: "Teknologi dan Alat Bantu",
    //   icon: "📱",
    //   summary: "Aplikasi dan tools yang dapat membantu",
    //   content:
    //     "Teknologi modern menawarkan berbagai alat yang dapat membantu anak dengan diskalkulia.\n\nAplikasi yang direkomendasikan:\n• Aplikasi latihan matematika visual\n• Game edukasi matematika\n• Kalkulator dengan fitur text-to-speech\n• Software visualisasi matematika\n\nAlat bantu fisik:\n• Number line\n• Multiplication chart\n• Fraction tiles\n• Math manipulatives\n• Colored pencils untuk coding\n\nSemua alat ini dapat disesuaikan dengan kebutuhan individual anak.",
    //   readTime: "4 menit",
    // },
  ];

  const filteredArticles =
    activeCategory === "all"
      ? articles
      : articles.filter((article) => article.category === activeCategory);

  const toggleAccordion = (index: number) => {
    setExpandedIndex(expandedIndex === index ? -1 : index);
  };

  return (
    <View style={styles.container}>
      {/* Header with Gradient */}
      <LinearGradient
        colors={["#008C89", "#00A896"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Artikel Diskalkulia</Text>
        <Text style={styles.headerSubtitle}>
          Pelajari lebih lanjut tentang diskalkulia
        </Text>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Category Filter */}
        <View style={styles.categoryContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryButton,
                  activeCategory === category.id && styles.categoryButtonActive,
                ]}
                onPress={() => setActiveCategory(category.id)}
              >
                <Text style={styles.categoryIcon}>{category.icon}</Text>
                <Text
                  style={[
                    styles.categoryText,
                    activeCategory === category.id && styles.categoryTextActive,
                  ]}
                >
                  {category.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoIcon}>ℹ️</Text>
          <Text style={styles.infoText}>
            Ketuk artikel untuk membaca selengkapnya. Anda dapat memilih
            kategori untuk menemukan artikel spesifik.
          </Text>
        </View>

        {/* Articles Count */}
        <View style={styles.countContainer}>
          <Text style={styles.countText}>
            Menampilkan {filteredArticles.length} artikel
          </Text>
        </View>

        {/* Articles Accordion */}
        {filteredArticles.map((article, index) => (
          <View key={article.id} style={styles.accordionItem}>
            <TouchableOpacity
              style={styles.accordionHeader}
              onPress={() => toggleAccordion(index)}
              activeOpacity={0.7}
            >
              <View style={styles.accordionHeaderLeft}>
                <View style={styles.iconCircle}>
                  <Text style={styles.articleIcon}>{article.icon}</Text>
                </View>
                <View style={styles.titleContainer}>
                  <Text style={styles.accordionTitle}>{article.title}</Text>
                  <Text style={styles.accordionSummary}>{article.summary}</Text>
                  <View style={styles.metaContainer}>
                    <Ionicons name="time-outline" size={14} color="#999" />
                    <Text style={styles.readTime}>{article.readTime}</Text>
                  </View>
                </View>
              </View>
              <Ionicons
                name={expandedIndex === index ? "chevron-up" : "chevron-down"}
                size={24}
                color="#008C89"
              />
            </TouchableOpacity>
            {expandedIndex === index && (
              <View style={styles.accordionContent}>
                <Text style={styles.accordionText}>{article.content}</Text>
                <View style={styles.divider} />
                <View style={styles.footerActions}>
                  <TouchableOpacity style={styles.actionButton}>
                    <Ionicons
                      name="bookmark-outline"
                      size={20}
                      color="#008C89"
                    />
                    <Text style={styles.actionText}>Simpan</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton}>
                    <Ionicons name="share-outline" size={20} color="#008C89" />
                    <Text style={styles.actionText}>Bagikan</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        ))}

        {/* Empty State */}
        {filteredArticles.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyTitle}>Tidak ada artikel</Text>
            <Text style={styles.emptyText}>
              Belum ada artikel untuk kategori ini
            </Text>
          </View>
        )}

        {/* Bottom Spacing */}
        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.9)",
  },
  scrollContent: {
    paddingBottom: 20,
  },
  categoryContainer: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F0F0F0",
    marginRight: 8,
  },
  categoryButtonActive: {
    backgroundColor: "#008C89",
  },
  categoryIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  categoryTextActive: {
    color: "#FFFFFF",
  },
  infoCard: {
    flexDirection: "row",
    backgroundColor: "#E3F2FD",
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#2196F3",
  },
  infoIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: "#1976D2",
    lineHeight: 18,
  },
  countContainer: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  countText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "600",
  },
  accordionItem: {
    backgroundColor: "#FFF",
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  accordionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  accordionHeaderLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    marginRight: 12,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F0F9F9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  articleIcon: {
    fontSize: 24,
  },
  titleContainer: {
    flex: 1,
  },
  accordionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  accordionSummary: {
    fontSize: 13,
    color: "#666",
    lineHeight: 18,
    marginBottom: 6,
  },
  metaContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  readTime: {
    fontSize: 12,
    color: "#999",
  },
  accordionContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  accordionText: {
    fontSize: 15,
    color: "#333",
    lineHeight: 24,
    paddingTop: 16,
  },
  divider: {
    height: 1,
    backgroundColor: "#F0F0F0",
    marginVertical: 16,
  },
  footerActions: {
    flexDirection: "row",
    gap: 16,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "#F0F9F9",
    borderRadius: 8,
    gap: 6,
  },
  actionText: {
    fontSize: 14,
    color: "#008C89",
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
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
  },
  bottomSpace: {
    height: 20,
  },
});

export default ArticlePage;
