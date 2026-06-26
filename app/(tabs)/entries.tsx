// app/(tabs)/entries.tsx
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { api } from "../../lib/api";

const CATEGORIES = [
  "ALL",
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

const STATUS_COLOR: Record<string, string> = {
  PENDING: "#744210",
  TRANSCRIBED: "#2C5282",
  CLASSIFIED: "#276749",
  FAILED: "#742A2A",
};

type Entry = {
  id: string;
  title: string | null;
  category: string | null;
  mood: string | null;
  status: string;
  recordedAt: string;
};

export default function EntriesScreen() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchEntries = useCallback(async () => {
    try {
      const cat = selectedCategory === "ALL" ? undefined : selectedCategory;
      const data = await api.getEntries(cat);
      setEntries(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory]);

  // Poll every 4 seconds if any entries are still processing
  useEffect(() => {
    fetchEntries();

    pollRef.current = setInterval(() => {
      const hasPending = entries.some(
        (e) => e.status === "PENDING" || e.status === "TRANSCRIBED",
      );
      if (hasPending) fetchEntries();
    }, 4000);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [fetchEntries]);

  function onRefresh() {
    setRefreshing(true);
    fetchEntries();
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleString("en-IN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function renderEntry({ item }: { item: Entry }) {
    const isProcessing =
      item.status === "PENDING" || item.status === "TRANSCRIBED";
    const isFailed = item.status === "FAILED";

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/entry/${item.id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.emoji}>
            {item.category ? CATEGORY_EMOJI[item.category] : "⏳"}
          </Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: STATUS_COLOR[item.status] ?? "#4A5568" },
            ]}
          >
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>

        <Text style={styles.entryTitle}>
          {isFailed
            ? "Processing failed"
            : isProcessing
              ? "Processing..."
              : (item.title ?? "Untitled")}
        </Text>

        <View style={styles.cardFooter}>
          <Text style={styles.timestamp}>{formatDate(item.recordedAt)}</Text>
          {item.mood && <Text style={styles.mood}>{item.mood}</Text>}
        </View>

        {isProcessing && (
          <ActivityIndicator
            size="small"
            color="#63B3ED"
            style={{ marginTop: 8, alignSelf: "flex-start" }}
          />
        )}
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      {/* Category filter chips */}
      <FlatList
        horizontal
        data={CATEGORIES}
        keyExtractor={(c) => c}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.chip,
              selectedCategory === item && styles.chipActive,
            ]}
            onPress={() => setSelectedCategory(item)}
          >
            <Text
              style={[
                styles.chipText,
                selectedCategory === item && styles.chipTextActive,
              ]}
            >
              {item === "ALL"
                ? "All"
                : `${CATEGORY_EMOJI[item]} ${item.replace("_", " ")}`}
            </Text>
          </TouchableOpacity>
        )}
      />

      {loading ? (
        <ActivityIndicator color="#63B3ED" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(e) => e.id}
          renderItem={renderEntry}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>
              No entries yet. Record your first thought!
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F0F0F" },
  chips: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 100,
    backgroundColor: "#1A1A1A",
    borderWidth: 1,
    borderColor: "#2D2D2D",
  },
  chipActive: { backgroundColor: "#2B4C7E", borderColor: "#63B3ED" },
  chipText: { color: "#718096", fontSize: 13 },
  chipTextActive: { color: "#63B3ED" },
  list: { padding: 16, gap: 12 },
  card: {
    backgroundColor: "#1A1A1A",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#2D2D2D",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  emoji: { fontSize: 20 },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 100,
  },
  statusText: { color: "#FFF", fontSize: 11, fontWeight: "600" },
  entryTitle: { color: "#E2E8F0", fontSize: 16, fontWeight: "500" },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    alignItems: "center",
  },
  timestamp: { color: "#4A5568", fontSize: 12 },
  mood: { color: "#718096", fontSize: 12, fontStyle: "italic" },
  empty: { color: "#4A5568", textAlign: "center", marginTop: 60, fontSize: 15 },
});
