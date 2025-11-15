import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useMovies, Movie } from "@/hook/useMovies";

export default function MovieListScreen() {
  const {
    filteredMovies,
    search,
    setSearch,
    watchedFilter,
    setWatchedFilter,
    loading,
    toggleMovieWatched,
    removeMovie,
    addMovie,
    editMovie,
    importMoviesFromAPI,
    importLoading,
    importError,
  } = useMovies();

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [rating, setRating] = useState("");
  const [error, setError] = useState("");

  // ==========================
  // Validation
  // ==========================
  const validate = () => {
    if (!title.trim()) return "Tên phim không được để trống.";

    if (year.trim()) {
      const y = Number(year);
      const currentYear = new Date().getFullYear();
      if (isNaN(y)) return "Năm phải là số.";
      if (y < 1900 || y > currentYear) return `Năm phải từ 1900 đến ${currentYear}.`;
    }

    if (rating.trim()) {
      const r = Number(rating);
      if (isNaN(r) || r < 1 || r > 5) return "Rating phải từ 1 đến 5 hoặc để trống.";
    }

    return "";
  };

  // ==========================
  // Handle Add / Edit
  // ==========================
  const handleSave = async () => {
    const errMsg = validate();
    if (errMsg) {
      setError(errMsg);
      return;
    }

    const y = year.trim() ? Number(year) : null;
    const r = rating.trim() ? Number(rating) : null;

    if (editingMovie) {
      await editMovie(editingMovie.id, title.trim(), y, r);
    } else {
      await addMovie(title.trim(), y, r);
    }

    setModalVisible(false);
    setEditingMovie(null);
    setTitle("");
    setYear("");
    setRating("");
    setError("");
  };

  const openEditModal = (movie?: Movie) => {
    if (movie) {
      setEditingMovie(movie);
      setTitle(movie.title);
      setYear(movie.year !== null ? movie.year.toString() : "");
      setRating(movie.rating !== null ? movie.rating.toString() : "");
    } else {
      setEditingMovie(null);
      setTitle("");
      setYear("");
      setRating("");
    }
    setError("");
    setModalVisible(true);
  };

  // ==========================
  // Render
  // ==========================
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2196f3" />
        <Text>Đang tải...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* Search Input */}
      <TextInput
        placeholder="Tìm phim..."
        style={styles.input}
        value={search}
        onChangeText={setSearch}
      />

      {/* Filter Buttons */}
      <View style={styles.filterRow}>
        {(["all", "watched", "unwatched"] as const).map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[
              styles.filterBtn,
              watchedFilter === filter && styles.filterBtnActive,
            ]}
            onPress={() => setWatchedFilter(filter)}
          >
            <Text>
              {filter === "all" ? "Tất cả" : filter === "watched" ? "Đã xem" : "Chưa xem"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Empty State */}
      {filteredMovies.length === 0 && (
        <View style={styles.center}>
          <Text style={styles.emptyText}>Chưa có phim nào trong danh sách.</Text>
        </View>
      )}

      {/* Movie List */}
      <FlatList
        data={filteredMovies}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => toggleMovieWatched(item.id, item.watched)}
            onLongPress={() => openEditModal(item)}
            style={[
              styles.movieItem,
              item.watched === 1 && { backgroundColor: "#e6ffe6" },
            ]}
          >
            <Text
              style={[
                styles.movieTitle,
                item.watched === 1 && { textDecorationLine: "line-through", opacity: 0.6 },
              ]}
            >
              {item.title} ({item.year ?? "?"})
            </Text>
            {item.watched === 1 && <Text style={{ color: "green" }}>✓ Đã xem</Text>}
            <TouchableOpacity onPress={() => removeMovie(item)}>
              <Text style={styles.deleteText}>Xóa</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      {/* Import API Button */}
      <TouchableOpacity
        style={[styles.btn, { backgroundColor: "#2196f3", marginBottom: 106 }]}
        onPress={() =>
          importMoviesFromAPI(
            "https://67c81bfd0acf98d07084e174.mockapi.io/tranvietnhan_22690621"
          )
        }
        disabled={importLoading}
      >
        <Text style={{ color: "#fff" }}>
          {importLoading ? "Đang import..." : "Import từ API"}
        </Text>
      </TouchableOpacity>

      {importError ? <Text style={{ color: "red", marginBottom: 8 }}>{importError}</Text> : null}

      {/* Floating Add Button */}
      <TouchableOpacity style={styles.addBtn} onPress={() => openEditModal()}>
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
              <TouchableOpacity style={[styles.btn, { backgroundColor: "#4caf50" }]} onPress={handleSave}>
                <Text style={{ color: "#fff" }}>{editingMovie ? "Lưu" : "Thêm"}</Text>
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
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { fontSize: 16, color: "#777" },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10, marginTop: 10 },
  filterRow: { flexDirection: "row", marginTop: 8 },
  filterBtn: { paddingVertical: 6, paddingHorizontal: 12, borderWidth: 1, borderColor: "#ccc", borderRadius: 8, marginRight: 8 },
  filterBtnActive: { backgroundColor: "#4caf50", borderColor: "#4caf50" },
  movieItem: { padding: 12, borderBottomWidth: 1, borderColor: "#ddd" },
  movieTitle: { fontSize: 16 },
  deleteText: { color: "red", fontWeight: "bold" },
  addBtn: { position: "absolute", bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: "#2196f3", justifyContent: "center", alignItems: "center", elevation: 4 },
  addBtnText: { fontSize: 28, color: "#fff", marginTop: -2 },
  modalOverlay: { flex: 1, backgroundColor: "#00000090", justifyContent: "center", padding: 20 },
  modalBox: { backgroundColor: "#fff", borderRadius: 10, padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: "600", marginBottom: 12 },
  row: { flexDirection: "row", justifyContent: "space-between", marginTop: 16 },
  btn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  error: { color: "red", marginBottom: 8 },
});
