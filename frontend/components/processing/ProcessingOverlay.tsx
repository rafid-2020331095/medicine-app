import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Image } from 'react-native';
import { BlurView } from 'expo-blur';
import { PulseLoader } from './PulseLoader';
import { StepIndicator } from './StepIndicator';
import { Colors } from '../../constants/colors';

interface Props {
  uploadProgress: number;
  imageUri: string | null;
  appState: string;
}

export function ProcessingOverlay({ uploadProgress, imageUri, appState }: Props) {
  const [step1Status, setStep1Status] = useState<'pending' | 'active' | 'done'>('pending');
  const [step2Status, setStep2Status] = useState<'pending' | 'active' | 'done'>('pending');
  const [step3Status, setStep3Status] = useState<'pending' | 'active' | 'done'>('pending');
  const [step4Status, setStep4Status] = useState<'pending' | 'active' | 'done'>('pending');

  useEffect(() => {
    if (appState === 'uploading' || appState === 'processing') {
      if (uploadProgress < 1) {
        setStep1Status('active');
        setStep2Status('pending');
        setStep3Status('pending');
        setStep4Status('pending');
      } else {
        setStep1Status('done');
        setStep2Status('active');

        const timeout1 = setTimeout(() => {
          setStep2Status('done');
          setStep3Status('active');
        }, 1500);

        const timeout2 = setTimeout(() => {
          setStep3Status('done');
          setStep4Status('active');
        }, 3000);

        return () => {
          clearTimeout(timeout1);
          clearTimeout(timeout2);
        };
      }
    } else if (appState === 'results') {
      setStep1Status('done');
      setStep2Status('done');
      setStep3Status('done');
      setStep4Status('done');
    }
  }, [uploadProgress, appState]);

  if (appState !== 'uploading' && appState !== 'processing') {
    return null;
  }

  return (
    <View style={StyleSheet.absoluteFill}>
      {imageUri && (
        <Image style={StyleSheet.absoluteFill} source={{ uri: imageUri }} blurRadius={20} />
      )}
      <View style={styles.overlay} />
      
      <View style={styles.centerContainer}>
        <PulseLoader />
        
        <View style={styles.blurContainerWrapper}>
          <BlurView intensity={50} style={styles.blurCard} tint="dark">
            <StepIndicator label="Uploading image..." status={step1Status} />
            <StepIndicator label="Detecting medicine..." status={step2Status} />
            <StepIndicator label="Reading text (OCR)..." status={step3Status} />
            <StepIndicator label="Analyzing with AI..." status={step4Status} />
          </BlurView>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  centerContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  blurContainerWrapper: {
    width: '85%',
    borderRadius: 24,
    overflow: 'hidden',
  },
  blurCard: {
    padding: 24,
    backgroundColor: Colors.glassOverlay,
  },
});
