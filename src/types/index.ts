export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export type Grade = "A+" | "A" | "B" | "C" | "D" | "F";

export type Severity = "low" | "moderate" | "high" | "critical";

export interface User {
  id: string;
  email: string;
  createdAt: string;
  updatedAt?: string;
}

export interface UserProfile {
  id: string;
  userId: string;
  fullName: string | null;
  avatarUrl: string | null;
  dateOfBirth: string | null;
  biologicalSex: "male" | "female" | "other" | "prefer_not_to_say" | null;
  goals: string[];
  dietaryRestrictions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Supplement {
  id: string;
  name: string;
  brand: string | null;
  category: string | null;
  description: string | null;
  ingredients: string[];
  warnings: string[];
  servingSize: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StackItem {
  id: string;
  supplementId: string;
  supplement: Supplement;
  dosage: string;
  frequency: string;
  notes: string | null;
  createdAt: string;
}

export interface Interaction {
  id: string;
  supplementIds: string[];
  severity: Severity;
  title: string;
  description: string;
  recommendation: string;
  sources: string[];
  createdAt: string;
}

export interface AnalysisConflict {
  id: string;
  supplementIds: string[];
  severity: Severity;
  title: string;
  description: string;
  recommendation: string;
}

export interface Analysis {
  id: string;
  userId: string | null;
  stack: StackItem[];
  grade: Grade;
  score: number;
  summary: string;
  benefits: string[];
  risks: string[];
  conflicts: AnalysisConflict[];
  interactions: Interaction[];
  createdAt: string;
}

export interface UserProfileRow {
  id: string;
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  date_of_birth: string | null;
  biological_sex: UserProfile["biologicalSex"];
  goals: string[] | null;
  dietary_restrictions: string[] | null;
  created_at: string;
  updated_at: string;
}

export type Database = {
  public: {
    Tables: {
      user_profiles: {
        Row: UserProfileRow;
        Insert: Omit<UserProfileRow, "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<UserProfileRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
