import React, { useCallback, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ViewToken,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  ZoomIn,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

const { width, height } = Dimensions.get('window');

interface Slide {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  colors: [string, string];
}

const slides: Slide[] = [
  {
    id: '1',
    emoji: '💰',
    title: 'Track Every Peso',
    subtitle:
      'Effortlessly log your daily expenses and know exactly where your money goes.',
    colors: ['#007AFF', '#5856D6'],
  },
  {
    id: '2',
    emoji: '🎯',
    title: 'Set Smart Budgets',
    subtitle:
      'Create monthly limits for each category and stay on top of your spending goals.',
    colors: ['#34C759', '#30D158'],
  },
  {
    id: '3',
    emoji: '📊',
    title: 'See the Big Picture',
    subtitle:
      'Beautiful charts and insights help you make better financial decisions.',
    colors: ['#AF52DE', '#5856D6'],
  },
];

const ONBOARDING_KEY = 'budget_app_onboarded';

function SlideContent({ item }: { item: Slide }) {
  return (
    <View style={styles.slideContent}>
      <Animated.Text
        entering={ZoomIn.duration(600).delay(200)}
        style={styles.emoji}
      >
        {item.emoji}
      </Animated.Text>
      <Animated.Text
        entering={FadeInDown.duration(500).delay(400)}
        style={styles.title}
      >
        {item.title}
      </Animated.Text>
      <Animated.Text
        entering={FadeInDown.duration(500).delay(600)}
        style={styles.subtitle}
      >
        {item.subtitle}
      </Animated.Text>
    </View>
  );
}

export default function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList<Slide>>(null);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        setCurrentIndex(viewableItems[0].index);
      }
    }
  ).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const completeOnboarding = useCallback(async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    router.replace('/(tabs)');
  }, []);

  const isLastSlide = currentIndex === slides.length - 1;

  const renderSlide = ({ item }: { item: Slide }) => (
    <LinearGradient
      colors={item.colors}
      style={styles.slide}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <SlideContent item={item} />
    </LinearGradient>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Background gradient for the current slide (visible behind dots/buttons) */}
      <LinearGradient
        colors={slides[currentIndex].colors}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Skip button */}
      {!isLastSlide && (
        <Animated.View entering={FadeIn.duration(400)} style={styles.skipContainer}>
          <Pressable onPress={completeOnboarding} hitSlop={16}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </Animated.View>
      )}

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
      />

      {/* Bottom section */}
      <Animated.View entering={FadeInUp.duration(500).delay(300)} style={styles.bottomSection}>
        {/* Dot indicators */}
        <View style={styles.dotsContainer}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentIndex ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        {/* Get Started button (last slide) or Next hint */}
        {isLastSlide ? (
          <Animated.View entering={FadeInDown.duration(400)} style={styles.buttonWrapper}>
            <Pressable
              style={({ pressed }) => [
                styles.getStartedButton,
                pressed && styles.getStartedButtonPressed,
              ]}
              onPress={completeOnboarding}
            >
              <Text style={styles.getStartedText}>Get Started</Text>
            </Pressable>
          </Animated.View>
        ) : (
          <View style={styles.buttonWrapper}>
            <Pressable
              style={({ pressed }) => [
                styles.nextButton,
                pressed && { opacity: 0.7 },
              ]}
              onPress={() => {
                flatListRef.current?.scrollToIndex({
                  index: currentIndex + 1,
                  animated: true,
                });
              }}
            >
              <Text style={styles.nextText}>Next</Text>
            </Pressable>
          </View>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  skipContainer: {
    position: 'absolute',
    top: 60,
    right: 24,
    zIndex: 10,
  },
  skipText: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 17,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  slide: {
    width,
    height,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slideContent: {
    alignItems: 'center',
    paddingHorizontal: 40,
    marginTop: -80,
  },
  emoji: {
    fontSize: 80,
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.88)',
    textAlign: 'center',
    lineHeight: 26,
    letterSpacing: 0.1,
  },
  bottomSection: {
    position: 'absolute',
    bottom: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
  },
  dot: {
    borderRadius: 50,
    marginHorizontal: 5,
  },
  dotActive: {
    width: 10,
    height: 10,
    backgroundColor: '#FFFFFF',
  },
  dotInactive: {
    width: 7,
    height: 7,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  buttonWrapper: {
    width: '100%',
    alignItems: 'center',
  },
  getStartedButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 16,
    minWidth: 220,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  getStartedButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  getStartedText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#007AFF',
    letterSpacing: 0.2,
  },
  nextButton: {
    paddingVertical: 16,
    paddingHorizontal: 48,
    alignItems: 'center',
  },
  nextText: {
    fontSize: 17,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    letterSpacing: 0.2,
  },
});
