export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      [key: string]: Record<string, unknown>
    }
    Views: {
      [key: string]: Record<string, unknown>
    }
    Functions: {
      [key: string]: Record<string, unknown>
    }
    Enums: {
      [key: string]: Record<string, unknown>
    }
    CompositeTypes: {
      [key: string]: Record<string, unknown>
    }
  }
}
