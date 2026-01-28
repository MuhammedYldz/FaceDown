import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { SessionHistoryItem } from "../components/SessionHistoryItem";
import { useAppContext } from "../context/AppContext";
import { HISTORY_STYLES } from "../utils/constants";

export default function HistoryScreen() {
  const { sessions } = useAppContext();
  const router = useRouter();

  return (
    <View style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      <View style={{ paddingHorizontal: 24, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#111827' }}>Session history</Text>
        <Pressable onPress={() => router.push("/")}>
          <Text style={{ color: '#6b7280', marginTop: 8, fontSize: 16 }}>Back to timer</Text>
        </Pressable>
      </View>
      <ScrollView style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
        {sessions.length === 0 ? (
          <View style={{ paddingVertical: 40, alignItems: 'center' }}>
            <Text style={{ color: '#6b7280', fontSize: 16 }}>No sessions yet.</Text>
          </View>
        ) : (
          sessions.map((session) => (
            <SessionHistoryItem key={session.id} session={session} />
          ))
        )}
      </ScrollView>
    </View>
  );
}
