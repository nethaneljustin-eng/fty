export type SubscriptionTier = 'FREE' | 'PREMIUM';

export type GoalMode = 'MAINTAIN' | 'BULK_SLOW' | 'LEAN_FOR_EVENT' | 'EXAM_MODE' | 'TRAVELLING';

export interface UserProfile {
  name: string;
  age: number;
  weight: number;
  targetWeight: number;
  height: number;
  gender: 'male' | 'female' | 'other';
  activityLevel: 'sedentary' | 'moderate' | 'active';
  trainingDays?: number;
  bodyFat?: number;
  onboarded: boolean;
  tier: SubscriptionTier;
  goalMode: GoalMode;
  dailyCalorieTarget: number;
  macroTargets: {
    protein: number;
    carbs: number;
    fat: number;
  };
  isMetric: boolean;
  isDarkMode: boolean;
  language: string;
  dailyUsage: {
    date: string;
    aiScans: number;
    barcodeScans: number;
  };
  streaks: {
    tracking: number;
    calories: number;
    protein: number;
    lastUpdate: string;
  };
  workouts: WorkoutRecord[];
  hasSeenNotificationPrompt: boolean;
  notificationsEnabled: boolean;
}

export interface WorkoutRecord {
  id: string;
  type: string;
  duration: number; // in minutes
  caloriesBurned: number;
  timestamp: number;
  intensity: 'low' | 'medium' | 'high';
}

export interface CoachMessage {
  role: 'user' | 'ai';
  text: string;
  timestamp: number;
}

export interface CoachChat {
  id: string;
  title: string;
  messages: CoachMessage[];
  lastUpdate: number;
}

export interface Nutrients {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  foodName: string;
  servingSize: string;
  ingredients: string[];
  isProcessed: boolean;
  qualityScore: number;
  fiber: number;
}

export interface ScanRecord extends Nutrients {
  id: string;
  timestamp: number;
  imageUrl?: string;
  type: 'AI' | 'MANUAL' | 'BARCODE' | 'DESCRIBE';
}

export interface WeightLog {
  date: string;
  value: number;
}

export interface FastingLog {
  id: string;
  startTime: number;
  endTime: number;
  duration: number;
  type: string;
  notes?: string;
}

export interface FastingSession {
  startTime: number;
  endTime?: number;
  targetDuration: number;
}

export enum AppPath {
  ONBOARDING = 'ONBOARDING',
  DASHBOARD = 'DASHBOARD',
  SCAN = 'SCAN',
  FASTING = 'FASTING',
  COACH = 'COACH',
  PROFILE = 'PROFILE',
  UPGRADE = 'UPGRADE',
  SETTINGS = 'SETTINGS'
}