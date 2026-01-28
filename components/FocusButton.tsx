import React from "react";
import { Pressable, Text } from "react-native";

interface FocusButtonProps {
  label: string;
  onPress: () => void;
  className?: string; // Deprecated - kept for compatibility but not used
  textClassName?: string; // Deprecated - kept for compatibility but not used
}

export function FocusButton({
  label,
  onPress,
  className,
  textClassName,
}: FocusButtonProps) {
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'FocusButton.tsx:17',message:'FocusButton render',data:{className,textClassName,label},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'B'})}).catch(()=>{});
  // #endregion

  const handlePress = () => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'FocusButton.tsx:22',message:'FocusButton onPress called',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    try {
      onPress();
    } catch (error) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'FocusButton.tsx:28',message:'FocusButton onPress error',data:{error:String(error)},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'B'})}).catch(()=>{});
      // #endregion
      throw error;
    }
  };

  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'FocusButton.tsx:35',message:'FocusButton returning Pressable',data:{className,hasOnPress:!!onPress},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'B'})}).catch(()=>{});
  // #endregion

  return (
    <Pressable
      onPress={handlePress}
      style={{ marginTop: 32, paddingHorizontal: 48, paddingVertical: 16, backgroundColor: '#000000', borderRadius: 9999 }}
    >
      <Text
        style={{ color: '#ffffff', fontSize: 20, fontWeight: '600' }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
