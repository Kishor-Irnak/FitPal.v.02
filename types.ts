
export type Screen = 'ONBOARDING' | 'DASHBOARD' | 'RUNNING_DETAIL' | 'MENTORING' | 'PROFILE' | 'WORKOUTS';

export interface WeightEntry {
  date: string; // ISO date string YYYY-MM-DD
  weight: number;
}

export type SetTag = 'NORMAL' | 'WARMUP' | 'DROPSET' | 'FAILURE';

export interface WorkoutSet {
  id: string;
  reps: number;
  weight: number;
  unit: 'kg' | 'lbs';
  completed: boolean;
  tag?: SetTag;
}

export interface ExerciseLog {
  id: string;
  name: string;
  sets: WorkoutSet[];
}

export interface WorkoutSession {
  id: string;
  date: number; // timestamp
  name: string; // e.g., "Push Day"
  exercises: ExerciseLog[];
}

export interface RunData {
  id: string;
  startTime: number;
  distance: number; // km
  steps: number;
  calories: number;
  duration: number; // seconds
  path: {lat: number, lng: number}[];
  speedHistory: {time: string, speed: number}[]; // speed in km/h
}

export interface BodyMeasurementEntry {
  date: string;
  chest?: number;
  arms?: number;
  waist?: number;
  hips?: number;
  legs?: number;
}

export interface Goal {
  id: string;
  type: 'STRENGTH' | 'WEIGHT' | 'HABIT';
  title: string;
  target: number;
  current: number;
  unit: string;
  deadline?: string;
  completed: boolean;
}

export interface User {
  name: string;
  avatarUrl: string;
  height: number; // cm
  weight: number; // kg
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  weightHistory: WeightEntry[];
  measurements: BodyMeasurementEntry[];
  goals: Goal[];
  workouts: WorkoutSession[];
  activeWorkout?: WorkoutSession | null;
  runs: RunData[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}
