// app/entry/[id].tsx
import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Modal,
  FlatList,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Audio } from "expo-av";
import { api } from "../../lib/api";

const CATEGORIES = [
  "IDEA",
  "DREAM",
  "PURCHASE",
  "TASK",
  "JOURNAL_NOTE",
  "RANDOM_THOUGHT",
];

const CATEGORY_EMOJI: Record<string, string> = {
  IDEA: "💡",
  DREAM: "🌙",
  PURCHASE: "🛒",
  TASK: "✅",
  JOURNAL_NOTE: "📓",
  RANDOM_THOUGHT: "💬",
};

export default function EntryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [entry, setEntry] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  useEffect(() => {
    fetchEntry();
    return () => {
      sound?.unloadAsync();
    };
  }, [id]);

  async function fetchEntry() {
    try {
      const data = await api.getEntry(id);
      setEntry(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function togglePlayback() {
    if (!entry?.audioUrl) return;

    if (sound) {
      if (isPlaying) {
        await sound.pauseAsync();
        setIsPlaying(false);
      } else {
        await sound.playAsync();
        setIsPlaying(true);
      }
      return;
    }

    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: entry.audioUrl },
      { shouldPlay: true },
    );
    newSound.setOnPlaybackStatusUpdate((s) => {
      if (s.isLoaded && s.didJustFinish) setIsPlaying(false);
    });
    setSound(newSound);
    setIsPlaying(true);
  }

  async function changeCategory(category: string) {
    await api.updateEntry(id, { category });
    setEntry((prev: any) => ({ ...prev, category }));
    setShowCategoryPicker(false);
  }

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#63B3ED" />
      </View>
    );

  if (!entry)
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Entry not found</Text>
      </View>
    );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Audio playback */}
      <TouchableOpacity style={styles.playButton} onPress={togglePlayback}>
        <Text style={styles.playButtonText}>
          {isPlaying ? "⏸ Pause" : "▶ Play Recording"}
        </Text>
      </TouchableOpacity>

      {/* Category */}
      <View style={styles.section}>
        <Text style={styles.label}>Category</Text>
        <TouchableOpacity
          style={styles.categoryButton}
          onPress={() => setShowCategoryPicker(true)}
        >
          <Text style={styles.categoryText}>
            {entry.category
              ? `${CATEGORY_EMOJI[entry.category]} ${entry.category.replace("_", " ")}`
              : "Tap to set category"}
          </Text>
          <Text style={styles.editHint}>edit</Text>
        </TouchableOpacity>
      </View>

      {/* Title */}
      {entry.title && (
        <View style={styles.section}>
          <Text style={styles.label}>Title</Text>
          <Text style={styles.value}>{entry.title}</Text>
        </View>
      )}

      {/* Tags */}
      {entry.tags?.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.label}>Tags</Text>
          <View style={styles.tags}>
            {entry.tags.map((tag: string) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>#{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Mood */}
      {entry.mood && (
        <View style={styles.section}>
          <Text style={styles.label}>Mood</Text>
          <Text style={styles.value}>{entry.mood}</Text>
        </View>
      )}

      {/* Transcript */}
      <View style={styles.section}>
        <Text style={styles.label}>Transcript</Text>
        <Text style={styles.transcript}>
          {entry.transcript ??
            (entry.status === "FAILED"
              ? "Transcription failed."
              : "Transcribing...")}
        </Text>
      </View>

      {/* Category picker modal */}
      <Modal visible={showCategoryPicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choose Category</Text>
            <FlatList
              data={CATEGORIES}
              keyExtractor={(c) => c}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalOption}
                  onPress={() => changeCategory(item)}
                >
                  <Text style={styles.modalOptionText}>
                    {CATEGORY_EMOJI[item]} {item.replace("_", " ")}
                  </Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => setShowCategoryPicker(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F0F0F" },
  content: { padding: 20, gap: 24 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0F0F0F",
  },
  errorText: { color: "#FC8181" },
  playButton: {
    backgroundColor: "#1A1A1A",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2D2D2D",
  },
  playButtonText: { color: "#63B3ED", fontSize: 16, fontWeight: "600" },
  section: { gap: 6 },
  label: {
    color: "#4A5568",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  value: { color: "#E2E8F0", fontSize: 16 },
  categoryButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#1A1A1A",
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#2D2D2D",
  },
  categoryText: { color: "#E2E8F0", fontSize: 15 },
  editHint: { color: "#4A5568", fontSize: 13 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: {
    backgroundColor: "#1A1A1A",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
  },
  tagText: { color: "#718096", fontSize: 13 },
  transcript: { color: "#CBD5E0", fontSize: 15, lineHeight: 24 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#1A1A1A",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
  },
  modalTitle: {
    color: "#E2E8F0",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  modalOption: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#2D2D2D",
  },
  modalOptionText: { color: "#E2E8F0", fontSize: 16 },
  modalCancel: { marginTop: 12, alignItems: "center", padding: 14 },
  modalCancelText: { color: "#FC8181", fontSize: 16 },
});
