import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { db, toggleWatched } from "@/db";

type Movie = {
  id: number;
  title: string;
  year: number | null;
  watched: number;
  rating: number | null;
};

export default function MovieListScreen() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
    
  // Modal state
  const [modalVisible, setModalVisible] = useState(false);

  // Form fields
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [rating, setRating] = useState("");

  const [error, setError] = useState("");
    const onToggleWatched = async (id: number, current: number) => {
  const newValue = current === 1 ? 0 : 1;

  await toggleWatched(id, newValue);

  // cập nhật lại UI (load lại từ DB)
  loadMovies();
};

  const loadMovies = async () => {
    try {
      const rows = await db.getAllAsync<Movie>(
        "SELECT * FROM movies ORDER BY created_at DESC"
      );
      setMovies(rows);
    } catch (err) {
      console.log("Error loading movies:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMovies();
  }, []);

  // ==========================
  // VALIDATION
  // ==========================
  const validate = () => {
    if (!title.trim()) return "Tên phim không được để trống.";

    if (year.trim()) {
      const y = Number(year);
      const currentYear = new Date().getFullYear();

      if (isNaN(y)) return "Năm phải là số.";
      if (y < 1900 || y > currentYear)
        return `Năm phải từ 1900 đến ${currentYear}.`;
    }

    if (rating.trim()) {
      const r = Number(rating);
      if (isNaN(r) || r < 1 || r > 5)
        return "Rating phải từ 1 đến 5 hoặc để trống.";
    }

    return "";
  };

  // ==========================
  // INSERT MOVIE
  // ==========================
  const addMovie = async () => {
    const errMsg = validate();
    if (errMsg) {
      setError(errMsg);
      return;
    }

    setError("");

    const y = year.trim() ? Number(year) : null;
    const r = rating.trim() ? Number(rating) : null;

    await db.runAsync(
      `INSERT INTO movies (title, year, watched, rating, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [title.trim(), y, 0, r, Date.now()]
    );

    // Reset form
    setTitle("");
    setYear("");
    setRating("");
    setModalVisible(false);

    // Reload list
    loadMovies();
  };

  // ==========================
  // UI RENDER
  // ==========================

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Đang tải...</Text>
      </View>
    );
  }

  if (movies.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Chưa có phim nào trong danh sách.</Text>

        {/* NÚT + */}
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>

        {/* MODAL */}
        {renderModal()}
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <FlatList
  data={movies}
  keyExtractor={(item) => item.id.toString()}
  renderItem={({ item }) => (
    <TouchableOpacity
      onPress={() => onToggleWatched(item.id, item.watched)}
      style={{
        padding: 12,
        borderBottomWidth: 1,
        borderColor: "#ddd",
        backgroundColor: item.watched === 1 ? "#e6ffe6" : "white"
      }}
    >
      <Text
        style={{
          fontSize: 16,
          textDecorationLine: item.watched ? "line-through" : "none",
          opacity: item.watched ? 0.6 : 1
        }}
      >
        {item.title} ({item.year})
      </Text>

      {item.watched === 1 && (
        <Text style={{ color: "green" }}>✓ Đã xem</Text>
      )}
    </TouchableOpacity>
  )}
/>

      {/* NÚT + */}
      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.addBtnText}>+</Text>
      </TouchableOpacity>

      {/* MODAL */}
      {renderModal()}
    </View>
  );

  // ==========================
  // MODAL RENDER FUNCTION
  // ==========================
  function renderModal() {
    return (
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Thêm phim mới</Text>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <TextInput
              placeholder="Tên phim *"
              style={styles.input}
              value={title}
              onChangeText={setTitle}
            />

            <TextInput
              placeholder="Năm (tuỳ chọn)"
              style={styles.input}
              keyboardType="numeric"
              value={year}
              onChangeText={setYear}
            />

            <TextInput
              placeholder="Rating (1-5)"
              style={styles.input}
              keyboardType="numeric"
              value={rating}
              onChangeText={setRating}
            />

            <View style={styles.row}>
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: "#ccc" }]}
                onPress={() => setModalVisible(false)}
              >
                <Text>Huỷ</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.btn, { backgroundColor: "#4caf50" }]}
                onPress={addMovie}
              >
                <Text style={{ color: "#fff" }}>Thêm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }
}

// ==========================
// STYLES
// ==========================
const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#777",
  },
  item: {
    backgroundColor: "#fff",
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
  },
  text: {
    marginTop: 4,
    fontSize: 14,
  },

  // FAB button
  addBtn: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2196f3",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
  },
  addBtnText: {
    fontSize: 28,
    color: "#fff",
    marginTop: -2,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "#00000090",
    justifyContent: "center",
    padding: 20,
  },
  modalBox: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  btn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  error: {
    color: "red",
    marginBottom: 8,
  },
});
