import React from "react";
import { Text, View } from "react-native";

import { SCREEN_STYLES } from "../utils/constants";

interface ShameScreenProps {
  remainingSeconds: number;
}

const formatTime = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
};

export function ShameScreen({ remainingSeconds }: ShameScreenProps) {
  return (
    <View style={{ flex: 1, backgroundColor: '#dc2626', alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#ffffff', fontSize: 36, fontWeight: '900', letterSpacing: -1 }}>
        Put me back.
      </Text>
      <Text style={{ color: '#fecaca', fontSize: 18, marginTop: 16 }}>
        Focus breaks when you look.
      </Text>
      <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 60, fontFamily: 'monospace', marginTop: 32 }}>
        {formatTime(remainingSeconds)}
      </Text>
    </View>
  );
}
