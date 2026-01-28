import React, { Component, ErrorInfo, ReactNode } from "react";
import { Text, View } from "react-native";

import { logger } from "../utils/logger";

interface Props {
  children: ReactNode;
  componentName?: string; // Phase 5: Add componentName to identify which component failed
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const componentName = this.props.componentName || "Unknown";
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'ErrorBoundary.tsx:25',message:'ErrorBoundary caught error',data:{componentName,message:error.message,name:error.name},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
    // #endregion
    logger.error(`ErrorBoundary caught an error in component: ${componentName}`, {
      componentName,
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name,
      },
      errorInfo: {
        componentStack: errorInfo.componentStack,
      },
    });
  }

  render() {
    if (this.state.hasError) {
      const componentName = this.props.componentName || "Unknown";
      return (
        <View style={{ flex: 1, backgroundColor: '#fef2f2', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 }}>
          <Text style={{ fontSize: 30, fontWeight: 'bold', color: '#b91c1c', marginBottom: 16 }}>
            Something went wrong
          </Text>
          <Text style={{ color: '#dc2626', textAlign: 'center', marginBottom: 16, fontSize: 18, fontWeight: '600' }}>
            Component: {componentName}
          </Text>
          <Text 
            style={{ color: '#dc2626', textAlign: 'center', marginBottom: 24 }}
            numberOfLines={10}
            ellipsizeMode="tail"
          >
            {this.state.error?.message || "An unexpected error occurred"}
          </Text>
          <Text
            style={{ color: '#ef4444', fontSize: 14, textAlign: 'center', marginBottom: 32 }}
            onPress={() => this.setState({ hasError: false, error: null })}
          >
            Tap to try again
          </Text>
          {__DEV__ && this.state.error?.stack && (
            <Text 
              style={{ fontSize: 12, color: '#f87171', fontFamily: 'monospace' }}
              numberOfLines={20}
              ellipsizeMode="tail"
            >
              {this.state.error.stack}
            </Text>
          )}
        </View>
      );
    }

    return this.props.children;
  }
}
