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
import { db, toggleWatched, updateMovie } from "@/db";
import { Alert } from "react-native";
import { deleteMovie } from "@/db";
import { useMemo } from "react";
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
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
    const [search, setSearch] = useState("");
const [watchedFilter, setWatchedFilter] = useState<"all" | "watched" | "unwatched">("all");
  // Form fields
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [rating, setRating] = useState("");
  const [error, setError] = useState("");
const filteredMovies = useMemo(() => {
  return movies.filter((movie) => {
    const matchesSearch = movie.title.toLowerCase().includes(search.toLowerCase());
    const matchesWatched =
      watchedFilter === "all"
        ? true
        : watchedFilter === "watched"
        ? movie.watched === 1
        : movie.watched === 0;
    return matchesSearch && matchesWatched;
  });
}, [movies, search, watchedFilter]);

  // ==========================
  // Load movies from DB
  // ==========================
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
  // Toggle watched
  // ==========================
  const onToggleWatched = async (id: number, current: number) => {
    const newValue = current === 1 ? 0 : 1;
    await toggleWatched(id, newValue);
    loadMovies();
  };
  const onDeleteMovie = (movie: Movie) => {
  Alert.alert(
    "Xác nhận",
    `Bạn có chắc muốn xóa phim "${movie.title}" không?`,
    [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          await deleteMovie(movie.id);
          loadMovies(); // reload list
        },
      },
    ]
  );
};

  // ==========================
  // Validation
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
  // Add movie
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
    loadMovies();
  };

  // ==========================
  // Open Edit Modal
  // ==========================
  const openEditModal = (movie: Movie) => {
    setEditingMovie(movie);
    setTitle(movie.title);
    setYear(movie.year ? movie.year.toString() : "");
    setRating(movie.rating ? movie.rating.toString() : "");
    setError("");
    setModalVisible(true);
  };

  // ==========================
  // Save Edit
  // ==========================
  const saveEdit = async () => {
    if (!editingMovie) return;

    const errMsg = validate();
    if (errMsg) {
      setError(errMsg);
      return;
    }

    const y = year.trim() ? Number(year) : null;
    const r = rating.trim() ? Number(rating) : null;

    await updateMovie(editingMovie.id, title.trim(), y, r);

    setEditingMovie(null);
    setModalVisible(false);
    loadMovies();
  };

  // ==========================
  // RENDER
  // ==========================
  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Đang tải...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
         <TextInput
    placeholder="Tìm phim..."
    style={styles.input}
    value={search}
    onChangeText={setSearch}
  />

  {/* Filter buttons */}
  <View style={{ flexDirection: "row", marginTop: 8 }}>
    <TouchableOpacity
      style={[
        styles.filterBtn,
        watchedFilter === "all" && styles.filterBtnActive,
      ]}
      onPress={() => setWatchedFilter("all")}
    >
      <Text>Tất cả</Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={[
        styles.filterBtn,
        watchedFilter === "watched" && styles.filterBtnActive,
      ]}
      onPress={() => setWatchedFilter("watched")}
    >
      <Text>Đã xem</Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={[
        styles.filterBtn,
        watchedFilter === "unwatched" && styles.filterBtnActive,
      ]}
      onPress={() => setWatchedFilter("unwatched")}
    >
      <Text>Chưa xem</Text>
    </TouchableOpacity>
  </View>
      {filteredMovies.length === 0 && (
        <View style={styles.center}>
          <Text style={styles.emptyText}>
            Chưa có phim nào trong danh sách.
          </Text>
        </View>
      )}

      <FlatList
        data={filteredMovies}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => onToggleWatched(item.id, item.watched)}
            onLongPress={() => openEditModal(item)}
            style={{
              padding: 12,
              borderBottomWidth: 1,
              borderColor: "#ddd",
              backgroundColor: item.watched === 1 ? "#e6ffe6" : "white",
            }}
          >
            <Text
              style={{
                fontSize: 16,
                textDecorationLine: item.watched ? "line-through" : "none",
                opacity: item.watched ? 0.6 : 1,
              }}
            >
              {item.title} ({item.year ?? "?"})
            </Text>
            {item.watched === 1 && <Text style={{ color: "green" }}>✓ Đã xem</Text>}
            <TouchableOpacity onPress={() => onDeleteMovie(item)}>
    <Text style={{ color: "red", fontWeight: "bold" }}>Xóa</Text>
  </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      {/* Floating Add/Edit Button */}
      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => {
          setEditingMovie(null);
          setTitle("");
          setYear("");
          setRating("");
          setError("");
          setModalVisible(true);
        }}
      >
        <Text style={styles.addBtnText}>+</Text>
      </TouchableOpacity>

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              {editingMovie ? "Chỉnh sửa phim" : "Thêm phim mới"}
            </Text>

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
                onPress={editingMovie ? saveEdit : addMovie}
              >
                <Text style={{ color: "#fff" }}>
                  {editingMovie ? "Lưu" : "Thêm"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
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
  filterBtn: {
  paddingVertical: 6,
  paddingHorizontal: 12,
  borderWidth: 1,
  borderColor: "#ccc",
  borderRadius: 8,
  marginRight: 8,
},
filterBtnActive: {
  backgroundColor: "#4caf50",
  borderColor: "#4caf50",
  color: "#fff",
},

});
