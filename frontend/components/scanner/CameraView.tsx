import React, { useRef, useState, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { CameraView as ExpoCameraView } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import { ScannerFrame } from './ScannerFrame';
import { CountdownRing } from './CountdownRing';
import { CaptureFlash } from './CaptureFlash';
import { IMAGE_MAX_WIDTH, IMAGE_QUALITY } from '../../constants/config';
import { AppState } from '../../types';

interface Props {
  appState: AppState;
  countdownValue: number;
  onCaptureComplete: (uri: string) => void;
}

export function CameraView({ appState, countdownValue, onCaptureComplete }: Props) {
  const cameraRef = useRef<ExpoCameraView>(null);
  const [takingPhoto, setTakingPhoto] = useState(false);

  useEffect(() => {
    const handleCapture = async () => {
      if (!cameraRef.current || takingPhoto) return;
      setTakingPhoto(true);

      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: false,
        });

        if (!photo) return;

        const manipulated = await ImageManipulator.manipulateAsync(
          photo.uri,
          [{ resize: { width: IMAGE_MAX_WIDTH } }],
          { compress: IMAGE_QUALITY, format: ImageManipulator.SaveFormat.JPEG }
        );

        onCaptureComplete(manipulated.uri);
      } catch (e) {
        console.error(e);
      } finally {
        setTakingPhoto(false);
      }
    };

    if (appState === 'capturing' && !takingPhoto) {
      handleCapture();
    }
  }, [appState, takingPhoto, onCaptureComplete]);

  return (
    <View style={styles.container}>
      <ExpoCameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="back"
      />
      
      <ScannerFrame isActive={appState === 'countdown'} />

      {appState === 'countdown' && (
        <CountdownRing value={countdownValue} />
      )}

      {appState === 'capturing' && (
        <CaptureFlash />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    overflow: 'hidden',
  },
});
