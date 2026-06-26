// app/(tabs)/index.tsx
import { Audio } from "expo-av";
import { useEffect, useRef, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { api } from "../../lib/api";

type RecordingStatus = "idle" | "recording" | "uploading" | "done" | "error";

export default function RecordScreen() {
  const [status, setStatus] = useState<RecordingStatus>("idle");
  const [duration, setDuration] = useState(0);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  async function startRecording() {
    try {
      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) {
        Alert.alert(
          "Permission required",
          "Microphone access is needed to record.",
        );
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );

      recordingRef.current = recording;
      setStatus("recording");
      setDuration(0);

      // Start duration timer
      timerRef.current = setInterval(() => {
        setDuration((d) => {
          // Auto-stop at 3 minutes
          if (d >= 180) {
            stopRecording();
            return d;
          }
          return d + 1;
        });
      }, 1000);
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }

  async function stopRecording() {
    try {
      if (!recordingRef.current) return;
      if (timerRef.current) clearInterval(timerRef.current);

      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();
      recordingRef.current = null;

      if (!uri) throw new Error("No audio file");

      setStatus("uploading");
      await api.uploadAudio(uri);

      setStatus("done");
      setTimeout(() => {
        setStatus("idle");
        setDuration(0);
      }, 2000);
    } catch (err) {
      console.error(err);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  }

  function handlePress() {
    if (status === "recording") stopRecording();
    else if (status === "idle") startRecording();
  }

  function formatDuration(secs: number) {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  const BUTTON_LABEL = {
    idle: "⏺ Record",
    recording: "⏹ Stop",
    uploading: "Saving...",
    done: "✓ Saved!",
    error: "Error — tap to retry",
  }[status];

  const BUTTON_COLOR = {
    idle: "#E53E3E",
    recording: "#744210",
    uploading: "#4A5568",
    done: "#276749",
    error: "#742A2A",
  }[status];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>What's on your mind?</Text>

      {status === "recording" && (
        <Text style={styles.timer}>{formatDuration(duration)}</Text>
      )}

      <TouchableOpacity
        style={[styles.button, { backgroundColor: BUTTON_COLOR }]}
        onPress={handlePress}
        disabled={status === "uploading" || status === "done"}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>{BUTTON_LABEL}</Text>
      </TouchableOpacity>

      {status === "recording" && (
        <Text style={styles.hint}>Tap to stop recording</Text>
      )}
      {status === "idle" && (
        <Text style={styles.hint}>Tap to capture a thought</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0F0F0F",
    gap: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  timer: {
    fontSize: 48,
    fontWeight: "200",
    color: "#FC8181",
    letterSpacing: 4,
    fontVariant: ["tabular-nums"],
  },
  button: {
    paddingHorizontal: 48,
    paddingVertical: 20,
    borderRadius: 100,
    marginTop: 8,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  hint: {
    color: "#718096",
    fontSize: 14,
  },
});
