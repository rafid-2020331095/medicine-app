import React, { useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CapturedThumbnail } from './CapturedThumbnail';
import { MedicineInfoRow } from './MedicineInfoRow';
import { DetectedTextBadge } from './DetectedTextBadge';
import { AnimatedButton } from '../common/AnimatedButton';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { MedicineInfo, ScanResponse } from '../../types';
import { StatusChip } from '../common/StatusChip';

interface Props {
  isVisible: boolean;
  imageUri: string | null;
  scanResult: { response: ScanResponse; parsedInfo: MedicineInfo } | null;
  onScanAgain: () => void;
  onDismiss: () => void;
}

export function ResultCard({
  isVisible,
  imageUri,
  scanResult,
  onScanAgain,
  onDismiss,
}: Props) {
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(1000);

  useEffect(() => {
    if (isVisible) {
      translateY.value = withSpring(0, { damping: 15, stiffness: 120 });
    } else {
      translateY.value = withTiming(1000, { duration: 300 });
    }
  }, [isVisible, translateY]);

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      if (e.translationY > 0) {
        translateY.value = e.translationY;
      }
    })
    .onEnd((e) => {
      if (e.translationY > 150) {
        translateY.value = withTiming(1000, { duration: 300 });
        scheduleOnRN(onDismiss);
      } else {
        translateY.value = withSpring(0, { damping: 15, stiffness: 120 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!isVisible && translateY.value === 1000) return null;

  return (
    <View style={styles.overlay} pointerEvents={isVisible ? 'auto' : 'none'}>
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.card, animatedStyle, { paddingBottom: Math.max(insets.bottom, 24) }]}>
          <View style={styles.dragHandle} />
          
          <ScrollView bounces={false} style={styles.scrollView} showsVerticalScrollIndicator={false}>
            {imageUri && <CapturedThumbnail uri={imageUri} />}
            
            <View style={styles.content}>
              {scanResult ? (
                <>
                  <MedicineInfoRow
                    label="Brand Name"
                    value={scanResult.parsedInfo.brandName}
                    iconName="medkit"
                    isPrimary
                  />
                  <MedicineInfoRow
                    label="Chemical Name"
                    value={scanResult.parsedInfo.chemicalName}
                    iconName="flask"
                  />
                  <MedicineInfoRow
                    label="Manufacturer"
                    value={scanResult.parsedInfo.manufacturer}
                    iconName="business"
                  />
                  
                  <View style={styles.divider} />
                  
                  <View style={styles.ocrSection}>
                    <Text style={styles.sectionTitle}>Detected Text</Text>
                    {scanResult.response.detected_texts.length > 0 ? (
                      <View style={styles.badgesContainer}>
                        {scanResult.response.detected_texts.map((text, index) => (
                          <DetectedTextBadge key={`${text}-${index}`} text={text} />
                        ))}
                      </View>
                    ) : (
                      <View style={{ alignSelf: 'flex-start' }}>
                        <StatusChip label="No text detected" status="warning" />
                      </View>
                    )}
                  </View>
                </>
              ) : (
                <Text style={styles.errorText}>No result available.</Text>
              )}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <AnimatedButton title="Scan Again" onPress={onScanAgain} />
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    zIndex: 100,
  },
  card: {
    backgroundColor: Colors.bgCard,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  dragHandle: {
    width: 48,
    height: 5,
    backgroundColor: Colors.textMuted,
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 12,
  },
  scrollView: {
    maxHeight: '100%',
  },
  content: {
    padding: 24,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.bgCardBorder,
    marginVertical: 20,
  },
  ocrSection: {
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: Typography.size.label,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  errorText: {
    color: Colors.error,
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.body,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.bgCardBorder,
  },
});
