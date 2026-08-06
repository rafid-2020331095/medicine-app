import React, { useEffect } from 'react';
import { StyleSheet, View, Text, Alert } from 'react-native';
import { useCameraPermissions } from 'expo-camera';
import * as Linking from 'expo-linking';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CameraView } from '../components/scanner/CameraView';
import { ProcessingOverlay } from '../components/processing/ProcessingOverlay';
import { ResultCard } from '../components/results/ResultCard';
import { AnimatedButton } from '../components/common/AnimatedButton';
import { useScanner } from '../hooks/useScanner';
import { Colors } from '../constants/colors';
import { Typography } from '../constants/typography';

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const insets = useSafeAreaInsets();
  
  const {
    appState,
    countdownValue,
    capturedImageUri,
    scanResult,
    uploadProgress,
    error,
    startScan,
    onCaptureComplete,
    resetScan,
  } = useScanner();

  useEffect(() => {
    if (permission?.granted && appState === 'idle') {
      startScan();
    }
  }, [permission?.granted, appState, startScan]);

  useEffect(() => {
    if (appState === 'error') {
      Alert.alert(
        'Scan Failed',
        error || 'An unexpected error occurred.',
        [{ text: 'Try Again', onPress: resetScan }]
      );
    }
  }, [appState, error, resetScan]);

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, styles.permissionContainer]}>
        <Ionicons name="camera" size={64} color={Colors.textMuted} style={styles.permissionIcon} />
        <Text style={styles.permissionText}>
          MedScan needs camera access to scan medicine boxes.
        </Text>
        <AnimatedButton
          title={permission.canAskAgain ? 'Grant Permission' : 'Open Settings'}
          onPress={() => {
            if (permission.canAskAgain) {
              requestPermission();
            } else {
              Linking.openSettings();
            }
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        appState={appState}
        countdownValue={countdownValue}
        onCaptureComplete={onCaptureComplete}
      />

      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 20) }]}>
        <Text style={styles.title}>MedScan</Text>
        <Ionicons name="medkit" size={24} color={Colors.primary} />
      </View>

      {appState === 'idle' && (
        <View style={styles.hintContainer}>
          <Text style={styles.hintText}>Point at a medicine box</Text>
        </View>
      )}

      {appState === 'countdown' && (
        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 20) }]}>
          <View style={styles.pill}>
            <Text style={styles.pillText}>Auto-capturing in {countdownValue}s...</Text>
          </View>
        </View>
      )}

      {(appState === 'uploading' || appState === 'processing') && (
        <ProcessingOverlay
          uploadProgress={uploadProgress}
          imageUri={capturedImageUri}
          appState={appState}
        />
      )}

      <ResultCard
        isVisible={appState === 'results'}
        imageUri={capturedImageUri}
        scanResult={scanResult}
        onScanAgain={resetScan}
        onDismiss={resetScan}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  permissionContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  permissionIcon: {
    marginBottom: 24,
  },
  permissionText: {
    fontSize: Typography.size.body,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  topBar: {
    ...StyleSheet.absoluteFillObject,
    bottom: undefined,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 10,
  },
  title: {
    fontSize: Typography.size.body,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.white,
    marginRight: 8,
  },
  hintContainer: {
    position: 'absolute',
    top: '20%',
    width: '100%',
    alignItems: 'center',
  },
  hintText: {
    color: Colors.white,
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.size.label,
    letterSpacing: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    overflow: 'hidden',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    alignItems: 'center',
    padding: 24,
    zIndex: 10,
  },
  pill: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
  },
  pillText: {
    color: Colors.white,
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.size.label,
  },
});
