// app/(tabs)/journal.tsx — placeholder
import { StyleSheet, Text, View } from "react-native";

export default function JournalScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Daily journal coming in Week 3</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0F0F0F",
  },
  text: { color: "#4A5568", fontSize: 16 },
});
