import React, { useMemo, useRef, useState } from "react";
import { PanResponder, Text, View } from "react-native";

import {
  MAX_DURATION_MINUTES,
  MIN_DURATION_MINUTES,
} from "../utils/constants";

interface TimerDialProps {
  minutes: number;
  onChangeMinutes: (minutes: number) => void;
}

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(value, max));

export function TimerDial({ minutes, onChangeMinutes }: TimerDialProps) {
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const center = useMemo(() => {
    if (layout.width === 0 || layout.height === 0) {
      return { x: 0, y: 0 };
    }
    return { x: layout.width / 2, y: layout.height / 2 };
  }, [layout.height, layout.width]);
  const lastMinutes = useRef(minutes);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => {
          return layout.width > 0 && layout.height > 0;
        },
        onMoveShouldSetPanResponder: () => {
          return layout.width > 0 && layout.height > 0;
        },
        onPanResponderMove: (event) => {
          if (layout.width === 0 || layout.height === 0 || center.x === 0 || center.y === 0) {
            return;
          }

          const { locationX, locationY } = event.nativeEvent;
          const dx = locationX - center.x;
          const dy = locationY - center.y;
          const angle = Math.atan2(dy, dx);
          const normalized = (angle + Math.PI) / (2 * Math.PI);
          const raw =
            MIN_DURATION_MINUTES +
            normalized * (MAX_DURATION_MINUTES - MIN_DURATION_MINUTES);
          const next = Math.round(raw / 5) * 5;

          if (next !== lastMinutes.current) {
            lastMinutes.current = next;
            onChangeMinutes(clamp(next, MIN_DURATION_MINUTES, MAX_DURATION_MINUTES));
          }
        },
      }),
    [center.x, center.y, layout.width, layout.height, onChangeMinutes]
  );

  return (
    <View
      style={{
        width: 256,
        height: 256,
        borderRadius: 9999,
        borderWidth: 4,
        borderColor: '#e5e7eb',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      onLayout={(event) => {
        setLayout({
          width: event.nativeEvent.layout.width,
          height: event.nativeEvent.layout.height,
        });
      }}
      {...panResponder.panHandlers}
    >
      <Text style={{ fontSize: 48, fontWeight: 'bold', color: '#111827' }}>
        {minutes}
      </Text>
      <Text style={{ color: '#6b7280', marginTop: 8, fontSize: 16 }}>minutes</Text>
    </View>
  );
}
