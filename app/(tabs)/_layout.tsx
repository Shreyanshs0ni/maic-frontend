// app/(tabs)/_layout.tsx
import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: { backgroundColor: "#0F0F0F", borderTopColor: "#1A1A1A" },
        tabBarActiveTintColor: "#63B3ED",
        tabBarInactiveTintColor: "#4A5568",
        headerStyle: { backgroundColor: "#0F0F0F" },
        headerTintColor: "#E2E8F0",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Record",
          tabBarLabel: "Record",
          tabBarIcon: ({ color }) => <TabIcon label="⏺" color={color} />,
        }}
      />
      <Tabs.Screen
        name="entries"
        options={{
          title: "Entries",
          tabBarLabel: "Entries",
          tabBarIcon: ({ color }) => <TabIcon label="☰" color={color} />,
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: "Journal",
          tabBarLabel: "Journal",
          tabBarIcon: ({ color }) => <TabIcon label="📓" color={color} />,
        }}
      />
    </Tabs>
  );
}

function TabIcon({ label, color }: { label: string; color: string }) {
  const { Text } = require("react-native");
  return <Text style={{ fontSize: 18, color }}>{label}</Text>;
}
