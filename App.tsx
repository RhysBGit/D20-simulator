import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withRepeat,
  withSpring,
  runOnJS,
  Easing,
  interpolate,
  withDelay,
} from 'react-native-reanimated';
import { GestureHandlerRootView, TapGestureHandler } from 'react-native-gesture-handler';

const { width, height } = Dimensions.get('window');

// D&D Dice types
const DICE_TYPES = [
  { sides: 4, label: 'D4', color: '#e74c3c' },
  { sides: 6, label: 'D6', color: '#e67e22' },
  { sides: 8, label: 'D8', color: '#f1c40f' },
  { sides: 10, label: 'D10', color: '#2ecc71' },
  { sides: 12, label: 'D12', color: '#3498db' },
  { sides: 20, label: 'D20', color: '#9b59b6' },
];

// Theme colors
const COLORS = {
  background: ['#0f0c29', '#302b63', '#24243e'],
  primary: '#ffd700',
  secondary: '#c0a000',
  text: '#ffffff',
  textDim: '#888888',
  surface: 'rgba(255, 255, 255, 0.1)',
  surfaceActive: 'rgba(255, 215, 0, 0.3)',
};

interface DiceType {
  sides: number;
  label: string;
  color: string;
}

// Dice Shape Component - renders polygon based on dice type
const DiceShape: React.FC<{ dice: DiceType; size: number }> = ({ dice, size }) => {
  const getPolygonPoints = (sides: number, radius: number): string => {
    const points: string[] = [];
    const center = radius;
    const innerRadius = radius * 0.85;
    
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * Math.PI) / sides - Math.PI / 2;
      const x = center + innerRadius * Math.cos(angle);
      const y = center + innerRadius * Math.sin(angle);
      points.push(`${x},${y}`);
    }
    return points.join(' ');
  };

  return (
    <View style={[styles.diceShape, { width: size, height: size }]}>
      <View
        style={[
          styles.diceInner,
          {
            width: size * 0.85,
            height: size * 0.85,
            borderRadius: dice.sides === 6 ? size * 0.1 : size * 0.5,
            backgroundColor: dice.color,
            transform: [{ rotate: dice.sides === 4 ? '45deg' : '0deg' }],
          },
        ]}
      />
    </View>
  );
};

// Main Dice Component with animations
const RollingDice: React.FC<{
  dice: DiceType;
  result: number | null;
  isRolling: boolean;
  onRoll: () => void;
}> = ({ dice, result, isRolling, onRoll }) => {
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);
  const bounceY = useSharedValue(0);
  const shake = useSharedValue(0);
  const glow = useSharedValue(0);

  React.useEffect(() => {
    if (isRolling) {
      // Epic roll animation sequence
      rotation.value = withRepeat(
        withTiming(360, { duration: 150, easing: Easing.linear }),
        6,
        false
      );
      
      scale.value = withSequence(
        withTiming(0.8, { duration: 100 }),
        withRepeat(
          withSequence(
            withTiming(1.1, { duration: 75 }),
            withTiming(0.9, { duration: 75 })
          ),
          4,
          true
        ),
        withSpring(1.2, { damping: 3, stiffness: 200 })
      );

      shake.value = withRepeat(
        withSequence(
          withTiming(-15, { duration: 50 }),
          withTiming(15, { duration: 50 })
        ),
        8,
        true
      );

      bounceY.value = withSequence(
        withTiming(-50, { duration: 200 }),
        withTiming(0, { duration: 300, easing: Easing.bounce }),
        withTiming(-20, { duration: 150 }),
        withTiming(0, { duration: 200, easing: Easing.bounce })
      );

      glow.value = withDelay(
        800,
        withSequence(
          withTiming(1, { duration: 200 }),
          withTiming(0.5, { duration: 500 })
        )
      );
    } else {
      rotation.value = withTiming(0, { duration: 300 });
      scale.value = withSpring(1);
      shake.value = withTiming(0);
      bounceY.value = withTiming(0);
      glow.value = withTiming(0);
    }
  }, [isRolling]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: bounceY.value },
      { rotate: `${rotation.value + shake.value}deg` },
      { scale: scale.value },
    ],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: interpolate(glow.value, [0, 1], [0.3, 1]),
    shadowRadius: interpolate(glow.value, [0, 1], [10, 40]),
  }));

  const isCrit = result === dice.sides;
  const isCritFail = result === 1 && dice.sides === 20;

  return (
    <TapGestureHandler onActivated={onRoll}>
      <Animated.View
        style={[
          styles.diceContainer,
          animatedStyle,
          glowStyle,
          { shadowColor: dice.color },
        ]}
      >
        <View
          style={[
            styles.diceOuter,
            { borderColor: dice.color },
            isCrit && styles.critGlow,
            isCritFail && styles.critFailGlow,
          ]}
        >
          <LinearGradient
            colors={[dice.color, `${dice.color}99`, `${dice.color}66`]}
            style={styles.diceGradient}
          >
            <Text
              style={[
                styles.diceResult,
                isCrit && styles.critText,
                isCritFail && styles.critFailText,
              ]}
            >
              {isRolling ? '?' : result ?? '-'}
            </Text>
            <Text style={styles.diceLabel}>{dice.label}</Text>
          </LinearGradient>
        </View>
      </Animated.View>
    </TapGestureHandler>
  );
};

// Dice Selector Button
const DiceSelectorButton: React.FC<{
  dice: DiceType;
  isSelected: boolean;
  onSelect: () => void;
}> = ({ dice, isSelected, onSelect }) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSequence(
      withTiming(0.9, { duration: 50 }),
      withSpring(1, { damping: 10 })
    );
    onSelect();
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
      <Animated.View
        style={[
          styles.selectorButton,
          { borderColor: dice.color },
          isSelected && { backgroundColor: `${dice.color}40` },
          animatedStyle,
        ]}
      >
        <Text style={[styles.selectorText, { color: dice.color }]}>
          {dice.label}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

// Roll History Item
const HistoryItem: React.FC<{ dice: DiceType; result: number; index: number }> = ({
  dice,
  result,
  index,
}) => {
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(50);

  React.useEffect(() => {
    opacity.value = withDelay(index * 50, withTiming(1, { duration: 200 }));
    translateX.value = withDelay(
      index * 50,
      withSpring(0, { damping: 15 })
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  const isCrit = result === dice.sides;
  const isCritFail = result === 1 && dice.sides === 20;

  return (
    <Animated.View style={[styles.historyItem, animatedStyle]}>
      <View
        style={[
          styles.historyDot,
          { backgroundColor: dice.color },
          isCrit && styles.critHistoryDot,
          isCritFail && styles.failHistoryDot,
        ]}
      />
      <Text style={styles.historyLabel}>{dice.label}</Text>
      <Text
        style={[
          styles.historyResult,
          isCrit && styles.critText,
          isCritFail && styles.critFailText,
        ]}
      >
        {result}
      </Text>
    </Animated.View>
  );
};

// Main App
export default function App() {
  const [selectedDice, setSelectedDice] = useState<DiceType>(DICE_TYPES[5]); // D20 default
  const [result, setResult] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [history, setHistory] = useState<{ dice: DiceType; result: number }[]>([]);

  const rollButtonScale = useSharedValue(1);
  const rollButtonGlow = useSharedValue(0);

  const triggerHaptic = useCallback((type: 'light' | 'medium' | 'heavy' | 'success' | 'error') => {
    if (Platform.OS === 'web') return;
    
    switch (type) {
      case 'light':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'medium':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        break;
      case 'heavy':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        break;
      case 'success':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'error':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
    }
  }, []);

  const rollDice = useCallback(() => {
    if (isRolling) return;

    setIsRolling(true);
    setResult(null);
    triggerHaptic('medium');

    // Simulate rolling with multiple haptic pulses
    const rollDuration = 1000;
    const pulseInterval = 100;
    let pulseCount = 0;
    const maxPulses = rollDuration / pulseInterval;

    const pulseTimer = setInterval(() => {
      triggerHaptic('light');
      pulseCount++;
      if (pulseCount >= maxPulses) {
        clearInterval(pulseTimer);
      }
    }, pulseInterval);

    // Calculate result after animation
    setTimeout(() => {
      clearInterval(pulseTimer);
      const newResult = Math.floor(Math.random() * selectedDice.sides) + 1;
      setResult(newResult);
      setIsRolling(false);

      // Add to history
      setHistory((prev) => [
        { dice: selectedDice, result: newResult },
        ...prev.slice(0, 9),
      ]);

      // Haptic feedback based on result
      if (newResult === selectedDice.sides) {
        triggerHaptic('success');
      } else if (newResult === 1 && selectedDice.sides === 20) {
        triggerHaptic('error');
      } else {
        triggerHaptic('heavy');
      }
    }, rollDuration);
  }, [selectedDice, isRolling, triggerHaptic]);

  const rollButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: rollButtonScale.value }],
  }));

  const handleRollPress = () => {
    rollButtonScale.value = withSequence(
      withTiming(0.95, { duration: 50 }),
      withSpring(1, { damping: 10 })
    );
    rollDice();
  };

  const handleSelectDice = (dice: DiceType) => {
    setSelectedDice(dice);
    setResult(null);
    triggerHaptic('light');
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <LinearGradient colors={COLORS.background as any} style={styles.gradient}>
        <StatusBar style="light" />

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>⚔️ D20 Simulator ⚔️</Text>
          <Text style={styles.subtitle}>Tap dice or roll button</Text>
        </View>

        {/* Dice Selector */}
        <View style={styles.selectorContainer}>
          {DICE_TYPES.map((dice) => (
            <DiceSelectorButton
              key={dice.sides}
              dice={dice}
              isSelected={selectedDice.sides === dice.sides}
              onSelect={() => handleSelectDice(dice)}
            />
          ))}
        </View>

        {/* Main Dice Display */}
        <View style={styles.diceArea}>
          <RollingDice
            dice={selectedDice}
            result={result}
            isRolling={isRolling}
            onRoll={rollDice}
          />
        </View>

        {/* Roll Button */}
        <TouchableOpacity
          onPress={handleRollPress}
          disabled={isRolling}
          activeOpacity={0.8}
        >
          <Animated.View style={[styles.rollButton, rollButtonStyle]}>
            <LinearGradient
              colors={[COLORS.primary, COLORS.secondary]}
              style={styles.rollButtonGradient}
            >
              <Text style={styles.rollButtonText}>
                {isRolling ? '🎲 Rolling...' : '🎲 ROLL!'}
              </Text>
            </LinearGradient>
          </Animated.View>
        </TouchableOpacity>

        {/* History */}
        <View style={styles.historyContainer}>
          <Text style={styles.historyTitle}>Recent Rolls</Text>
          <View style={styles.historyList}>
            {history.map((item, index) => (
              <HistoryItem
                key={`${index}-${item.result}`}
                dice={item.dice}
                result={item.result}
                index={index}
              />
            ))}
            {history.length === 0 && (
              <Text style={styles.historyEmpty}>No rolls yet...</Text>
            )}
          </View>
        </View>
      </LinearGradient>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
    textShadowColor: 'rgba(255, 215, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textDim,
    marginTop: 5,
  },
  selectorContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 30,
    flexWrap: 'wrap',
  },
  selectorButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    margin: 5,
  },
  selectorText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  diceArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
  },
  diceContainer: {
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
  },
  diceOuter: {
    width: 180,
    height: 180,
    borderRadius: 30,
    borderWidth: 4,
    overflow: 'hidden',
  },
  diceGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  diceShape: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  diceInner: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  diceResult: {
    fontSize: 72,
    fontWeight: 'bold',
    color: COLORS.text,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
  },
  diceLabel: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 5,
  },
  critGlow: {
    shadowColor: '#ffd700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 30,
    borderColor: '#ffd700',
    borderWidth: 6,
  },
  critFailGlow: {
    shadowColor: '#ff0000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 30,
    borderColor: '#ff0000',
    borderWidth: 6,
  },
  critText: {
    color: '#ffd700',
    textShadowColor: '#ffd700',
    textShadowRadius: 20,
  },
  critFailText: {
    color: '#ff4444',
    textShadowColor: '#ff0000',
    textShadowRadius: 20,
  },
  rollButton: {
    marginVertical: 20,
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
  },
  rollButtonGradient: {
    paddingVertical: 18,
    paddingHorizontal: 50,
    alignItems: 'center',
  },
  rollButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a2e',
    letterSpacing: 2,
  },
  historyContainer: {
    paddingBottom: 40,
  },
  historyTitle: {
    fontSize: 16,
    color: COLORS.textDim,
    marginBottom: 10,
    textAlign: 'center',
  },
  historyList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  historyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  critHistoryDot: {
    shadowColor: '#ffd700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 5,
  },
  failHistoryDot: {
    shadowColor: '#ff0000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 5,
  },
  historyLabel: {
    fontSize: 12,
    color: COLORS.textDim,
    marginRight: 4,
  },
  historyResult: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  historyEmpty: {
    fontSize: 14,
    color: COLORS.textDim,
    fontStyle: 'italic',
  },
});
