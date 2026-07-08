export interface CycleData {
  cycleLength: number; // e.g., 28
  periodDuration: number; // e.g., 5
  lastPeriodDate: string; // YYYY-MM-DD
  mode: "pregnancy" | "safety"; // pregnancy = إصابة الهدف, safety = وضع الأمان
}

export type SymptomId = "cramps" | "fatigue" | "headache" | "breast" | "bloating";
export type MoodId = "high_energy" | "stressed" | "peaceful" | "swings";

export interface DailyLog {
  date: string; // YYYY-MM-DD
  symptoms: SymptomId[];
  mood: MoodId | null;
  notes: string;
}

export interface PartnerConnection {
  connected: boolean;
  husbandName: string;
  wifeName: string;
  syncCode: string;
}

export interface AimingRecord {
  month: string; // e.g., "مايو", "يونيو"
  accuracy: number; // percentage 0-100%
  attempts: number; // count
  hits: number; // count of well-timed intimacy
}
