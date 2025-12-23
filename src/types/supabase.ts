export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      chairs: {
        Row: {
          chair_number: number
          chair_type: Database["public"]["Enums"]["chair_type_enum"]
          created_at: string | null
          id: string
          last_maintenance: string | null
          location_id: string
          status: Database["public"]["Enums"]["chair_status_enum"] | null
          total_usage_minutes: number | null
          updated_at: string | null
        }
        Insert: {
          chair_number: number
          chair_type: Database["public"]["Enums"]["chair_type_enum"]
          created_at?: string | null
          id?: string
          last_maintenance?: string | null
          location_id: string
          status?: Database["public"]["Enums"]["chair_status_enum"] | null
          total_usage_minutes?: number | null
          updated_at?: string | null
        }
        Update: {
          chair_number?: number
          chair_type?: Database["public"]["Enums"]["chair_type_enum"]
          created_at?: string | null
          id?: string
          last_maintenance?: string | null
          location_id?: string
          status?: Database["public"]["Enums"]["chair_status_enum"] | null
          total_usage_minutes?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chairs_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      door_events: {
        Row: {
          event_time: string | null
          event_type: Database["public"]["Enums"]["door_event_enum"]
          id: string
          location_id: string
          user_id: string | null
        }
        Insert: {
          event_time?: string | null
          event_type: Database["public"]["Enums"]["door_event_enum"]
          id?: string
          location_id: string
          user_id?: string | null
        }
        Update: {
          event_time?: string | null
          event_type?: Database["public"]["Enums"]["door_event_enum"]
          id?: string
          location_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "door_events_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "door_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      franchises: {
        Row: {
          address: string | null
          business_registration_number: string | null
          commission_fixed_amount: number | null
          commission_rate: number | null
          commission_type: Database["public"]["Enums"]["commission_type_enum"]
          contact_email: string
          contact_phone: string | null
          contract_end: string | null
          contract_start: string
          created_at: string | null
          id: string
          name: string
          owner_name: string
          owner_type: Database["public"]["Enums"]["owner_type_enum"]
          status: Database["public"]["Enums"]["franchise_status_enum"] | null
          tax_id: string | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          business_registration_number?: string | null
          commission_fixed_amount?: number | null
          commission_rate?: number | null
          commission_type?: Database["public"]["Enums"]["commission_type_enum"]
          contact_email: string
          contact_phone?: string | null
          contract_end?: string | null
          contract_start: string
          created_at?: string | null
          id?: string
          name: string
          owner_name: string
          owner_type?: Database["public"]["Enums"]["owner_type_enum"]
          status?: Database["public"]["Enums"]["franchise_status_enum"] | null
          tax_id?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          business_registration_number?: string | null
          commission_fixed_amount?: number | null
          commission_rate?: number | null
          commission_type?: Database["public"]["Enums"]["commission_type_enum"]
          contact_email?: string
          contact_phone?: string | null
          contract_end?: string | null
          contract_start?: string
          created_at?: string | null
          id?: string
          name?: string
          owner_name?: string
          owner_type?: Database["public"]["Enums"]["owner_type_enum"]
          status?: Database["public"]["Enums"]["franchise_status_enum"] | null
          tax_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      locations_test: {
        Row: {
          address: string | null
          capacity: number | null
          created_at: string | null
          franchise_id: string
          id: string
          name: string
          operating_hours: Json | null
          timezone: string | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          capacity?: number | null
          created_at?: string | null
          franchise_id: string
          id?: string
          name: string
          operating_hours?: Json | null
          timezone?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          capacity?: number | null
          created_at?: string | null
          franchise_id?: string
          id?: string
          name?: string
          operating_hours?: Json | null
          timezone?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "locations_franchise_id_fkey"
            columns: ["franchise_id"]
            isOneToOne: false
            referencedRelation: "franchises"
            referencedColumns: ["id"]
          },
        ]
      }
      location_visits: {
        Row: {
          created_at: string | null
          duration_minutes: number | null
          end_time: string | null
          grace_period_ends_at: string | null
          id: string
          location_id: string
          start_time: string
          status: string | null
          updated_at: string | null
          user_id: string
          visit_expires_at: string | null
        }
        Insert: {
          created_at?: string | null
          duration_minutes?: number | null
          end_time?: string | null
          grace_period_ends_at?: string | null
          id?: string
          location_id: string
          start_time: string
          status?: string | null
          updated_at?: string | null
          user_id: string
          visit_expires_at?: string | null
        }
        Update: {
          created_at?: string | null
          duration_minutes?: number | null
          end_time?: string | null
          grace_period_ends_at?: string | null
          id?: string
          location_id?: string
          start_time?: string
          status?: string | null
          updated_at?: string | null
          user_id?: string
          visit_expires_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "location_visits_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_plans: {
        Row: {
          created_at: string | null
          id: string
          included_minutes: number | null
          membership_type: Database["public"]["Enums"]["membership_type_enum"]
          name: string
          price_cents_monthly: number
          stripe_price_id: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          included_minutes?: number | null
          membership_type: Database["public"]["Enums"]["membership_type_enum"]
          name: string
          price_cents_monthly: number
          stripe_price_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          included_minutes?: number | null
          membership_type?: Database["public"]["Enums"]["membership_type_enum"]
          name?: string
          price_cents_monthly?: number
          stripe_price_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_cents: number
          commission_cents: number | null
          created_at: string | null
          currency: string | null
          franchise_id: string | null
          id: string
          location_id: string | null
          payment_category: string
          status: Database["public"]["Enums"]["payment_status_enum"] | null
          stripe_customer_id: string | null
          stripe_payment_intent_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          amount_cents: number
          commission_cents?: number | null
          created_at?: string | null
          currency?: string | null
          franchise_id?: string | null
          id?: string
          location_id?: string | null
          payment_category: string
          status?: Database["public"]["Enums"]["payment_status_enum"] | null
          stripe_customer_id?: string | null
          stripe_payment_intent_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount_cents?: number
          commission_cents?: number | null
          created_at?: string | null
          currency?: string | null
          franchise_id?: string | null
          id?: string
          location_id?: string | null
          payment_category?: string
          status?: Database["public"]["Enums"]["payment_status_enum"] | null
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_franchise_id_fkey"
            columns: ["franchise_id"]
            isOneToOne: false
            referencedRelation: "franchises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      profiles: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string | null
          franchise_id: string | null
          is_approved: boolean | null
          membership_type:
            | Database["public"]["Enums"]["membership_type_enum"]
            | null
          name: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role_enum"]
          updated_at: string | null
          user_id: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          franchise_id?: string | null
          is_approved?: boolean | null
          membership_type?:
            | Database["public"]["Enums"]["membership_type_enum"]
            | null
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role_enum"]
          updated_at?: string | null
          user_id: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          franchise_id?: string | null
          is_approved?: boolean | null
          membership_type?:
            | Database["public"]["Enums"]["membership_type_enum"]
            | null
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role_enum"]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "profiles_franchise_id_fkey"
            columns: ["franchise_id"]
            isOneToOne: false
            referencedRelation: "franchises"
            referencedColumns: ["id"]
          },
        ]
      }
      sessions: {
        Row: {
          chair_id: string
          created_at: string | null
          duration_minutes: number | null
          end_time: string | null
          franchise_id: string
          id: string
          location_id: string
          payment_id: string | null
          start_time: string
          status: Database["public"]["Enums"]["session_status_enum"] | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          chair_id: string
          created_at?: string | null
          duration_minutes?: number | null
          end_time?: string | null
          franchise_id: string
          id?: string
          location_id: string
          payment_id?: string | null
          start_time: string
          status?: Database["public"]["Enums"]["session_status_enum"] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          chair_id?: string
          created_at?: string | null
          duration_minutes?: number | null
          end_time?: string | null
          franchise_id?: string
          id?: string
          location_id?: string
          payment_id?: string | null
          start_time?: string
          status?: Database["public"]["Enums"]["session_status_enum"] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessions_chair_id_fkey"
            columns: ["chair_id"]
            isOneToOne: false
            referencedRelation: "chairs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_franchise_id_fkey"
            columns: ["franchise_id"]
            isOneToOne: false
            referencedRelation: "franchises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      staff_assignments: {
        Row: {
          assigned_at: string | null
          created_at: string | null
          id: string
          is_manager: boolean | null
          location_id: string
          staff_user_id: string
        }
        Insert: {
          assigned_at?: string | null
          created_at?: string | null
          id?: string
          is_manager?: boolean | null
          location_id: string
          staff_user_id: string
        }
        Update: {
          assigned_at?: string | null
          created_at?: string | null
          id?: string
          is_manager?: boolean | null
          location_id?: string
          staff_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_assignments_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_assignments_staff_user_id_fkey"
            columns: ["staff_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          id: string
          membership_plan_id: string
          status: Database["public"]["Enums"]["subscription_status_enum"] | null
          stripe_subscription_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          cancel_at_period_end?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          membership_plan_id: string
          status?:
            | Database["public"]["Enums"]["subscription_status_enum"]
            | null
          stripe_subscription_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          membership_plan_id?: string
          status?:
            | Database["public"]["Enums"]["subscription_status_enum"]
            | null
          stripe_subscription_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_membership_plan_id_fkey"
            columns: ["membership_plan_id"]
            isOneToOne: false
            referencedRelation: "membership_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["user_role_enum"]
      }
      get_my_franchise_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_my_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["user_role_enum"]
      }
    }
    Enums: {
      chair_status_enum: "available" | "occupied" | "maintenance" | "offline"
      chair_type_enum: "massage_chair" | "oxygen_capsule"
      commission_type_enum: "percentage" | "fixed"
      door_event_enum: "entry" | "exit" | "denied"
      franchise_status_enum: "active" | "inactive" | "suspended" | "terminated"
      membership_type_enum: "basic" | "premium" | "vip"
      owner_type_enum: "individual" | "business"
      payment_status_enum:
        | "pending"
        | "requires_action"
        | "completed"
        | "failed"
        | "refunded"
      session_status_enum:
        | "active"
        | "completed"
        | "cancelled"
        | "expired"
        | "error"
      subscription_status_enum: "active" | "inactive" | "cancelled"
      user_role_enum: "master_admin" | "franchisee" | "staff" | "customer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      chair_status_enum: ["available", "occupied", "maintenance", "offline"],
      chair_type_enum: ["massage_chair", "oxygen_capsule"],
      commission_type_enum: ["percentage", "fixed"],
      door_event_enum: ["entry", "exit", "denied"],
      franchise_status_enum: ["active", "inactive", "suspended", "terminated"],
      membership_type_enum: ["basic", "premium", "vip"],
      owner_type_enum: ["individual", "business"],
      payment_status_enum: [
        "pending",
        "requires_action",
        "completed",
        "failed",
        "refunded",
      ],
      session_status_enum: [
        "active",
        "completed",
        "cancelled",
        "expired",
        "error",
      ],
      subscription_status_enum: ["active", "inactive", "cancelled"],
      user_role_enum: ["master_admin", "franchisee", "staff", "customer"],
    },
  },
} as const
