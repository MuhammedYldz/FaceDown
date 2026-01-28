import React from "react";
import { Text, View } from "react-native";

import { FocusButton } from "./FocusButton";
import { SCREEN_STYLES } from "../utils/constants";

interface CompleteScreenProps {
  minutes: number;
  onDone: () => void;
}

export function CompleteScreen({ minutes, onDone }: CompleteScreenProps) {
  return (
    <View style={{ flex: 1, backgroundColor: '#10b981', alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#ffffff', fontSize: 96, marginBottom: 24 }}>✓</Text>
      <Text style={{ color: '#ffffff', fontSize: 30, fontWeight: 'bold' }}>Focus complete</Text>
      <Text style={{ color: '#d1fae5', fontSize: 20, marginTop: 8 }}>
        {minutes} minutes face down
      </Text>
      <FocusButton
        label="Done"
        onPress={onDone}
      />
    </View>
  );
}
