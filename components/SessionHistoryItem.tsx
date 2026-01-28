import React from "react";
import { Text, View } from "react-native";

import { Session } from "../types";
import { HISTORY_STYLES } from "../utils/constants";

interface SessionHistoryItemProps {
  session: Session;
}

const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  return `${minutes} min`;
};

export function SessionHistoryItem({ session }: SessionHistoryItemProps) {
  const status = session.completed ? "Completed" : "Failed";
  const containerBgColor = session.completed ? '#d1fae5' : '#fee2e2';
  const textColor = session.completed ? '#065f46' : '#991b1b';

  return (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      marginBottom: 8,
      backgroundColor: containerBgColor,
      borderRadius: 12,
    }}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 18, fontWeight: '600', color: textColor }}>{status}</Text>
        <Text style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
          {new Date(session.startTime).toLocaleString()}
        </Text>
      </View>
      <Text style={{ fontSize: 18, fontWeight: '600', color: textColor }}>
        {formatDuration(session.actualDuration || session.targetDuration)}
      </Text>
    </View>
  );
}
