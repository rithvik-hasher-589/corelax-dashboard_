export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      campaign_signups: {
        Row: {
          campaign_id: string
          claimed_at: string | null
          created_at: string | null
          email: string
          id: string
          updated_at: string | null
          user_id: string | null
          verification_status: string | null
          verified_at: string | null
        }
        Insert: {
          campaign_id: string
          claimed_at?: string | null
          created_at?: string | null
          email: string
          id?: string
          updated_at?: string | null
          user_id?: string | null
          verification_status?: string | null
          verified_at?: string | null
        }
        Update: {
          campaign_id?: string
          claimed_at?: string | null
          created_at?: string | null
          email?: string
          id?: string
          updated_at?: string | null
          user_id?: string | null
          verification_status?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaign_signups_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_signups_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      campaigns: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          is_public: boolean
          name: string
          offer_type: string
          offer_value: Json | null
          promo_code: string | null
          stripe_coupon_id: string | null
          stripe_coupon_id_dev: string | null
          updated_at: string | null
          valid_from: string
          valid_until: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_public?: boolean
          name: string
          offer_type: string
          offer_value?: Json | null
          promo_code?: string | null
          stripe_coupon_id?: string | null
          stripe_coupon_id_dev?: string | null
          updated_at?: string | null
          valid_from?: string
          valid_until?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_public?: boolean
          name?: string
          offer_type?: string
          offer_value?: Json | null
          promo_code?: string | null
          stripe_coupon_id?: string | null
          stripe_coupon_id_dev?: string | null
          updated_at?: string | null
          valid_from?: string
          valid_until?: string | null
        }
        Relationships: []
      }
      commands: {
        Row: {
          command_type: string
          completed_at: string | null
          created_at: string | null
          dedupe_key: string | null
          device_id: string
          error_message: string | null
          id: string
          max_retries: number | null
          payload: Json | null
          priority: number | null
          retry_count: number | null
          scheduled_at: string | null
          sent_at: string | null
          status: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          command_type: string
          completed_at?: string | null
          created_at?: string | null
          dedupe_key?: string | null
          device_id: string
          error_message?: string | null
          id?: string
          max_retries?: number | null
          payload?: Json | null
          priority?: number | null
          retry_count?: number | null
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          command_type?: string
          completed_at?: string | null
          created_at?: string | null
          dedupe_key?: string | null
          device_id?: string
          error_message?: string | null
          id?: string
          max_retries?: number | null
          payload?: Json | null
          priority?: number | null
          retry_count?: number | null
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "commands_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "authorized_devices_view"
            referencedColumns: ["device_id"]
          },
          {
            foreignKeyName: "commands_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "devices"
            referencedColumns: ["device_id"]
          },
        ]
      }
      device_accounts: {
        Row: {
          device_id: string
          user_id: string
        }
        Insert: {
          device_id: string
          user_id: string
        }
        Update: {
          device_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "device_accounts_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "authorized_devices_view"
            referencedColumns: ["device_id"]
          },
          {
            foreignKeyName: "device_accounts_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "devices"
            referencedColumns: ["device_id"]
          },
        ]
      }
      devices: {
        Row: {
          authorization_expires_at: string | null
          authorized_at: string | null
          authorized_by: string | null
          created_at: string | null
          device_id: string
          device_type: string
          firmware_version: string | null
          id: string
          ip_address: unknown
          is_active: boolean | null
          is_authorized: boolean | null
          last_seen: string | null
          location_id: string | null
          mac_address: unknown
          metadata: Json | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          authorization_expires_at?: string | null
          authorized_at?: string | null
          authorized_by?: string | null
          created_at?: string | null
          device_id: string
          device_type: string
          firmware_version?: string | null
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          is_authorized?: boolean | null
          last_seen?: string | null
          location_id?: string | null
          mac_address?: unknown
          metadata?: Json | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          authorization_expires_at?: string | null
          authorized_at?: string | null
          authorized_by?: string | null
          created_at?: string | null
          device_id?: string
          device_type?: string
          firmware_version?: string | null
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          is_authorized?: boolean | null
          last_seen?: string | null
          location_id?: string | null
          mac_address?: unknown
          metadata?: Json | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "devices_authorized_by_fkey"
            columns: ["authorized_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "devices_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "current_location_pricing"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "devices_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      devices_test: {
        Row: {
          authorization_expires_at: string | null
          authorized_at: string | null
          authorized_by: string | null
          created_at: string | null
          device_id: string
          device_type: string
          firmware_version: string | null
          id: string
          ip_address: unknown
          is_authorized: boolean | null
          last_seen: string | null
          location_id: string | null
          mac_address: unknown
          metadata: Json | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          authorization_expires_at?: string | null
          authorized_at?: string | null
          authorized_by?: string | null
          created_at?: string | null
          device_id: string
          device_type: string
          firmware_version?: string | null
          id?: string
          ip_address?: unknown
          is_authorized?: boolean | null
          last_seen?: string | null
          location_id?: string | null
          mac_address?: unknown
          metadata?: Json | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          authorization_expires_at?: string | null
          authorized_at?: string | null
          authorized_by?: string | null
          created_at?: string | null
          device_id?: string
          device_type?: string
          firmware_version?: string | null
          id?: string
          ip_address?: unknown
          is_authorized?: boolean | null
          last_seen?: string | null
          location_id?: string | null
          mac_address?: unknown
          metadata?: Json | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "devices_test_authorized_by_fkey"
            columns: ["authorized_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "devices_test_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "current_location_pricing"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "devices_test_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      door_events: {
        Row: {
          details: Json | null
          device_id: string
          event_type: string
          id: string
          location_id: string | null
          timestamp: string | null
          user_id: string | null
        }
        Insert: {
          details?: Json | null
          device_id: string
          event_type: string
          id?: string
          location_id?: string | null
          timestamp?: string | null
          user_id?: string | null
        }
        Update: {
          details?: Json | null
          device_id?: string
          event_type?: string
          id?: string
          location_id?: string | null
          timestamp?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "door_events_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "current_location_pricing"
            referencedColumns: ["location_id"]
          },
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
      emergency_requests: {
        Row: {
          approval_token: string
          approved_at: string | null
          created_at: string | null
          executed_at: string | null
          id: string
          location_id: string
          requested_by: string | null
          status: string
        }
        Insert: {
          approval_token: string
          approved_at?: string | null
          created_at?: string | null
          executed_at?: string | null
          id?: string
          location_id: string
          requested_by?: string | null
          status?: string
        }
        Update: {
          approval_token?: string
          approved_at?: string | null
          created_at?: string | null
          executed_at?: string | null
          id?: string
          location_id?: string
          requested_by?: string | null
          status?: string
        }
        Relationships: []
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
          created_at: string
          id: string
          name: string
          owner_name: string
          owner_type: Database["public"]["Enums"]["owner_type_enum"]
          status: Database["public"]["Enums"]["franchise_status_enum"]
          tax_id: string | null
          updated_at: string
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
          created_at?: string
          id?: string
          name: string
          owner_name: string
          owner_type?: Database["public"]["Enums"]["owner_type_enum"]
          status?: Database["public"]["Enums"]["franchise_status_enum"]
          tax_id?: string | null
          updated_at?: string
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
          created_at?: string
          id?: string
          name?: string
          owner_name?: string
          owner_type?: Database["public"]["Enums"]["owner_type_enum"]
          status?: Database["public"]["Enums"]["franchise_status_enum"]
          tax_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      franchises_test: {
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
          created_at: string
          id: string
          name: string
          owner_name: string
          owner_type: Database["public"]["Enums"]["owner_type_enum"]
          status: Database["public"]["Enums"]["franchise_status_enum"]
          tax_id: string | null
          updated_at: string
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
          created_at?: string
          id?: string
          name: string
          owner_name: string
          owner_type?: Database["public"]["Enums"]["owner_type_enum"]
          status?: Database["public"]["Enums"]["franchise_status_enum"]
          tax_id?: string | null
          updated_at?: string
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
          created_at?: string
          id?: string
          name?: string
          owner_name?: string
          owner_type?: Database["public"]["Enums"]["owner_type_enum"]
          status?: Database["public"]["Enums"]["franchise_status_enum"]
          tax_id?: string | null
          updated_at?: string
        }
        Relationships: []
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
          status: string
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
          start_time?: string
          status?: string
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
          status?: string
          updated_at?: string | null
          user_id?: string
          visit_expires_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "location_visits_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "current_location_pricing"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "location_visits_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "location_visits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      locations: {
        Row: {
          address: string | null
          capacity: number | null
          created_at: string | null
          franchise_id: string
          id: string
          max_visit_minutes: number
          name: string
          operating_hours: Json | null
          pricing: Json | null
          timezone: string | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          capacity?: number | null
          created_at?: string | null
          franchise_id: string
          id?: string
          max_visit_minutes?: number
          name: string
          operating_hours?: Json | null
          pricing?: Json | null
          timezone?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          capacity?: number | null
          created_at?: string | null
          franchise_id?: string
          id?: string
          max_visit_minutes?: number
          name?: string
          operating_hours?: Json | null
          pricing?: Json | null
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
      locations_test: {
        Row: {
          address: string | null
          capacity: number | null
          created_at: string | null
          franchise_id: string
          id: string
          max_visit_minutes: number
          name: string
          operating_hours: Json | null
          pricing: Json | null
          timezone: string | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          capacity?: number | null
          created_at?: string | null
          franchise_id: string
          id?: string
          max_visit_minutes?: number
          name: string
          operating_hours?: Json | null
          pricing?: Json | null
          timezone?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          capacity?: number | null
          created_at?: string | null
          franchise_id?: string
          id?: string
          max_visit_minutes?: number
          name?: string
          operating_hours?: Json | null
          pricing?: Json | null
          timezone?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "locations_test_franchise_id_fkey"
            columns: ["franchise_id"]
            isOneToOne: false
            referencedRelation: "franchises"
            referencedColumns: ["id"]
          },
        ]
      }
      machine_entitlements: {
        Row: {
          created_at: string | null
          id: string
          is_free_access: boolean | null
          machine_type: Database["public"]["Enums"]["machine_type_enum"]
          metadata: Json | null
          minimum_subscription_tier:
            | Database["public"]["Enums"]["membership_type_enum"]
            | null
          required_addon_type:
            | Database["public"]["Enums"]["addon_type_enum"]
            | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_free_access?: boolean | null
          machine_type: Database["public"]["Enums"]["machine_type_enum"]
          metadata?: Json | null
          minimum_subscription_tier?:
            | Database["public"]["Enums"]["membership_type_enum"]
            | null
          required_addon_type?:
            | Database["public"]["Enums"]["addon_type_enum"]
            | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_free_access?: boolean | null
          machine_type?: Database["public"]["Enums"]["machine_type_enum"]
          metadata?: Json | null
          minimum_subscription_tier?:
            | Database["public"]["Enums"]["membership_type_enum"]
            | null
          required_addon_type?:
            | Database["public"]["Enums"]["addon_type_enum"]
            | null
          updated_at?: string | null
        }
        Relationships: []
      }
      machine_sessions: {
        Row: {
          created_at: string
          duration_minutes: number
          end_time: string | null
          id: string
          machine_id: string
          session_type: Database["public"]["Enums"]["session_type_enum"]
          start_time: string
          status: string
          updated_at: string
          user_id: string
          visit_id: string
          warmup_duration_seconds: number
          warmup_started_at: string | null
        }
        Insert: {
          created_at?: string
          duration_minutes?: number
          end_time?: string | null
          id?: string
          machine_id: string
          session_type?: Database["public"]["Enums"]["session_type_enum"]
          start_time?: string
          status?: string
          updated_at?: string
          user_id: string
          visit_id: string
          warmup_duration_seconds?: number
          warmup_started_at?: string | null
        }
        Update: {
          created_at?: string
          duration_minutes?: number
          end_time?: string | null
          id?: string
          machine_id?: string
          session_type?: Database["public"]["Enums"]["session_type_enum"]
          start_time?: string
          status?: string
          updated_at?: string
          user_id?: string
          visit_id?: string
          warmup_duration_seconds?: number
          warmup_started_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "machine_sessions_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "machines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "machine_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "machine_sessions_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "location_visits"
            referencedColumns: ["id"]
          },
        ]
      }
      machines: {
        Row: {
          created_at: string | null
          device_id: string | null
          id: string
          last_maintenance: string | null
          location_id: string
          machine_number: number
          machine_type: Database["public"]["Enums"]["machine_type_enum"]
          status: Database["public"]["Enums"]["machine_status_enum"] | null
          total_usage_minutes: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          device_id?: string | null
          id?: string
          last_maintenance?: string | null
          location_id: string
          machine_number: number
          machine_type: Database["public"]["Enums"]["machine_type_enum"]
          status?: Database["public"]["Enums"]["machine_status_enum"] | null
          total_usage_minutes?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          device_id?: string | null
          id?: string
          last_maintenance?: string | null
          location_id?: string
          machine_number?: number
          machine_type?: Database["public"]["Enums"]["machine_type_enum"]
          status?: Database["public"]["Enums"]["machine_status_enum"] | null
          total_usage_minutes?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_machine_device"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "authorized_devices_view"
            referencedColumns: ["device_id"]
          },
          {
            foreignKeyName: "fk_machine_device"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "devices"
            referencedColumns: ["device_id"]
          },
          {
            foreignKeyName: "machines_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "current_location_pricing"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "machines_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      machines_test: {
        Row: {
          created_at: string | null
          device_id: string | null
          id: string
          last_maintenance: string | null
          location_id: string
          machine_number: number
          machine_type: Database["public"]["Enums"]["machine_type_enum"]
          status: Database["public"]["Enums"]["machine_status_enum"] | null
          total_usage_minutes: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          device_id?: string | null
          id?: string
          last_maintenance?: string | null
          location_id: string
          machine_number: number
          machine_type: Database["public"]["Enums"]["machine_type_enum"]
          status?: Database["public"]["Enums"]["machine_status_enum"] | null
          total_usage_minutes?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          device_id?: string | null
          id?: string
          last_maintenance?: string | null
          location_id?: string
          machine_number?: number
          machine_type?: Database["public"]["Enums"]["machine_type_enum"]
          status?: Database["public"]["Enums"]["machine_status_enum"] | null
          total_usage_minutes?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "machines_duplicate_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "authorized_devices_view"
            referencedColumns: ["device_id"]
          },
          {
            foreignKeyName: "machines_duplicate_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "devices"
            referencedColumns: ["device_id"]
          },
          {
            foreignKeyName: "machines_test_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations_test"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_churn_feedback: {
        Row: {
          additional_comments: string | null
          churn_reason: string | null
          id: string
          submitted_at: string | null
          user_id: string
        }
        Insert: {
          additional_comments?: string | null
          churn_reason?: string | null
          id?: string
          submitted_at?: string | null
          user_id: string
        }
        Update: {
          additional_comments?: string | null
          churn_reason?: string | null
          id?: string
          submitted_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      monthly_performance: {
        Row: {
          available_chair_hours: number | null
          commission_cents: number | null
          created_at: string | null
          franchise_id: string
          id: string
          location_id: string
          month: number
          total_minutes_used: number | null
          total_revenue_cents: number | null
          total_sessions: number | null
          total_users: number | null
          unique_users: number | null
          updated_at: string | null
          utilization_rate: number | null
          utilized_chair_hours: number | null
          year: number
        }
        Insert: {
          available_chair_hours?: number | null
          commission_cents?: number | null
          created_at?: string | null
          franchise_id: string
          id?: string
          location_id: string
          month: number
          total_minutes_used?: number | null
          total_revenue_cents?: number | null
          total_sessions?: number | null
          total_users?: number | null
          unique_users?: number | null
          updated_at?: string | null
          utilization_rate?: number | null
          utilized_chair_hours?: number | null
          year: number
        }
        Update: {
          available_chair_hours?: number | null
          commission_cents?: number | null
          created_at?: string | null
          franchise_id?: string
          id?: string
          location_id?: string
          month?: number
          total_minutes_used?: number | null
          total_revenue_cents?: number | null
          total_sessions?: number | null
          total_users?: number | null
          unique_users?: number | null
          updated_at?: string | null
          utilization_rate?: number | null
          utilized_chair_hours?: number | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "monthly_performance_franchise_id_fkey"
            columns: ["franchise_id"]
            isOneToOne: false
            referencedRelation: "franchises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monthly_performance_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "current_location_pricing"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "monthly_performance_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          category: string | null
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          image_url: string | null
          target_type: string
          target_value: string | null
          title: string
        }
        Insert: {
          body: string
          category?: string | null
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          target_type: string
          target_value?: string | null
          title: string
        }
        Update: {
          body?: string
          category?: string | null
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          target_type?: string
          target_value?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      notifications_test: {
        Row: {
          body: string
          category: string | null
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          image_url: string | null
          target_type: string
          target_value: string | null
          title: string
        }
        Insert: {
          body: string
          category?: string | null
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          target_type: string
          target_value?: string | null
          title: string
        }
        Update: {
          body?: string
          category?: string | null
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          target_type?: string
          target_value?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_test_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      payments: {
        Row: {
          addon_product_id: string | null
          amount: number
          commission: number | null
          created_at: string | null
          currency: string | null
          franchise_id: string | null
          id: string
          location_id: string | null
          location_pricing_id: string | null
          metadata: Json | null
          payment_category: string
          status: Database["public"]["Enums"]["payment_status_enum"] | null
          stripe_customer_id: string | null
          stripe_payment_intent_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          addon_product_id?: string | null
          amount: number
          commission?: number | null
          created_at?: string | null
          currency?: string | null
          franchise_id?: string | null
          id?: string
          location_id?: string | null
          location_pricing_id?: string | null
          metadata?: Json | null
          payment_category: string
          status?: Database["public"]["Enums"]["payment_status_enum"] | null
          stripe_customer_id?: string | null
          stripe_payment_intent_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          addon_product_id?: string | null
          amount?: number
          commission?: number | null
          created_at?: string | null
          currency?: string | null
          franchise_id?: string | null
          id?: string
          location_id?: string | null
          location_pricing_id?: string | null
          metadata?: Json | null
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
            referencedRelation: "current_location_pricing"
            referencedColumns: ["location_id"]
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
      prices: {
        Row: {
          created_at: string
          currency: string
          description: string | null
          description_ja: string | null
          id: string
          interval_count: number
          interval_type: string
          is_active: boolean
          location_id: string | null
          metadata: Json | null
          price: number
          product_id: string
          stripe_price_id: string
          stripe_price_id_dev: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency?: string
          description?: string | null
          description_ja?: string | null
          id?: string
          interval_count?: number
          interval_type: string
          is_active?: boolean
          location_id?: string | null
          metadata?: Json | null
          price: number
          product_id: string
          stripe_price_id: string
          stripe_price_id_dev?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          description?: string | null
          description_ja?: string | null
          id?: string
          interval_count?: number
          interval_type?: string
          is_active?: boolean
          location_id?: string | null
          metadata?: Json | null
          price?: number
          product_id?: string
          stripe_price_id?: string
          stripe_price_id_dev?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prices_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "current_location_pricing"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "prices_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prices_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "current_location_pricing"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "prices_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "legacy_addon_products_compatibility"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prices_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "legacy_membership_plans_compatibility"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prices_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          created_at: string
          description: string | null
          display_order: number | null
          features: Json | null
          id: string
          is_active: boolean
          metadata: Json | null
          name: string
          product_type: Database["public"]["Enums"]["product_type_enum"]
          stripe_product_id: string | null
          stripe_product_id_dev: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          features?: Json | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name: string
          product_type: Database["public"]["Enums"]["product_type_enum"]
          stripe_product_id?: string | null
          stripe_product_id_dev?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          features?: Json | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name?: string
          product_type?: Database["public"]["Enums"]["product_type_enum"]
          stripe_product_id?: string | null
          stripe_product_id_dev?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          age_range: string | null
          approved_at: string | null
          approved_by: string | null
          auth_method: string | null
          campaign_source: string | null
          created_at: string | null
          eligible_promo_code: string | null
          email: string | null
          franchise_id: string | null
          gender: string | null
          invite_code: string | null
          is_approved: boolean | null
          line_display_name: string | null
          name: string | null
          onboarding_completed_at: string | null
          phone: string | null
          primary_location_id: string | null
          profile_picture_url: string | null
          promo_code_consumed_at: string | null
          promo_code_displayed_at: string | null
          promo_stripe_subscription_id: string | null
          referred_by_user_id: string | null
          role: Database["public"]["Enums"]["user_role_enum"]
          stripe_customer_id: string | null
          subscription_metadata: Json | null
          trial_status: Database["public"]["Enums"]["trial_status_enum"] | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          age_range?: string | null
          approved_at?: string | null
          approved_by?: string | null
          auth_method?: string | null
          campaign_source?: string | null
          created_at?: string | null
          eligible_promo_code?: string | null
          email?: string | null
          franchise_id?: string | null
          gender?: string | null
          invite_code?: string | null
          is_approved?: boolean | null
          line_display_name?: string | null
          name?: string | null
          onboarding_completed_at?: string | null
          phone?: string | null
          primary_location_id?: string | null
          profile_picture_url?: string | null
          promo_code_consumed_at?: string | null
          promo_code_displayed_at?: string | null
          promo_stripe_subscription_id?: string | null
          referred_by_user_id?: string | null
          role?: Database["public"]["Enums"]["user_role_enum"]
          stripe_customer_id?: string | null
          subscription_metadata?: Json | null
          trial_status?: Database["public"]["Enums"]["trial_status_enum"] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          age_range?: string | null
          approved_at?: string | null
          approved_by?: string | null
          auth_method?: string | null
          campaign_source?: string | null
          created_at?: string | null
          eligible_promo_code?: string | null
          email?: string | null
          franchise_id?: string | null
          gender?: string | null
          invite_code?: string | null
          is_approved?: boolean | null
          line_display_name?: string | null
          name?: string | null
          onboarding_completed_at?: string | null
          phone?: string | null
          primary_location_id?: string | null
          profile_picture_url?: string | null
          promo_code_consumed_at?: string | null
          promo_code_displayed_at?: string | null
          promo_stripe_subscription_id?: string | null
          referred_by_user_id?: string | null
          role?: Database["public"]["Enums"]["user_role_enum"]
          stripe_customer_id?: string | null
          subscription_metadata?: Json | null
          trial_status?: Database["public"]["Enums"]["trial_status_enum"] | null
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
          {
            foreignKeyName: "profiles_primary_location_id_fkey"
            columns: ["primary_location_id"]
            isOneToOne: false
            referencedRelation: "current_location_pricing"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "profiles_primary_location_id_fkey"
            columns: ["primary_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_referred_by_user_id_fkey"
            columns: ["referred_by_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      qr_generation_errors: {
        Row: {
          app_version: string | null
          created_at: string
          error_message: string
          error_type: string
          firebase_uid: string | null
          id: string
          jwt_exp: string | null
          jwt_iss: string | null
          jwt_sub: string | null
          location_id: string | null
          mode: string | null
          platform: string | null
          stage: string
        }
        Insert: {
          app_version?: string | null
          created_at?: string
          error_message: string
          error_type: string
          firebase_uid?: string | null
          id?: string
          jwt_exp?: string | null
          jwt_iss?: string | null
          jwt_sub?: string | null
          location_id?: string | null
          mode?: string | null
          platform?: string | null
          stage: string
        }
        Update: {
          app_version?: string | null
          created_at?: string
          error_message?: string
          error_type?: string
          firebase_uid?: string | null
          id?: string
          jwt_exp?: string | null
          jwt_iss?: string | null
          jwt_sub?: string | null
          location_id?: string | null
          mode?: string | null
          platform?: string | null
          stage?: string
        }
        Relationships: []
      }
      queue_notifications: {
        Row: {
          created_at: string | null
          id: string
          location_id: string
          message: string
          timestamp: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          location_id: string
          message: string
          timestamp?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          location_id?: string
          message?: string
          timestamp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "queue_notifications_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "current_location_pricing"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "queue_notifications_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          attempts: number
          blocked_until: string | null
          created_at: string
          expires_at: string
          first_attempt: string
          id: string
          key: string
          last_attempt: string
          limit_type: string
          updated_at: string
        }
        Insert: {
          attempts?: number
          blocked_until?: string | null
          created_at?: string
          expires_at: string
          first_attempt?: string
          id?: string
          key: string
          last_attempt?: string
          limit_type: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          blocked_until?: string | null
          created_at?: string
          expires_at?: string
          first_attempt?: string
          id?: string
          key?: string
          last_attempt?: string
          limit_type?: string
          updated_at?: string
        }
        Relationships: []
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
            referencedRelation: "current_location_pricing"
            referencedColumns: ["location_id"]
          },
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
      synthetic_checks: {
        Row: {
          created_at: string | null
          details: Json | null
          error_text: string | null
          id: string
          latency_ms: number | null
          status: string
        }
        Insert: {
          created_at?: string | null
          details?: Json | null
          error_text?: string | null
          id?: string
          latency_ms?: number | null
          status: string
        }
        Update: {
          created_at?: string | null
          details?: Json | null
          error_text?: string | null
          id?: string
          latency_ms?: number | null
          status?: string
        }
        Relationships: []
      }
      system_logs: {
        Row: {
          created_at: string
          id: string
          level: string
          message: string
          metadata: Json | null
        }
        Insert: {
          created_at?: string
          id?: string
          level: string
          message: string
          metadata?: Json | null
        }
        Update: {
          created_at?: string
          id?: string
          level?: string
          message?: string
          metadata?: Json | null
        }
        Relationships: []
      }
      used_nonces: {
        Row: {
          device_id: string
          expires_at: string
          id: string
          nonce: string
          used_at: string | null
        }
        Insert: {
          device_id: string
          expires_at?: string
          id?: string
          nonce: string
          used_at?: string | null
        }
        Update: {
          device_id?: string
          expires_at?: string
          id?: string
          nonce?: string
          used_at?: string | null
        }
        Relationships: []
      }
      user_fcm_tokens: {
        Row: {
          created_at: string | null
          fcm_token: string
          id: string
          platform: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          fcm_token: string
          id?: string
          platform: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          fcm_token?: string
          id?: string
          platform?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_invites: {
        Row: {
          completed_at: string | null
          created_at: string | null
          id: string
          invite_code: string
          invitee_user_id: string
          inviter_user_id: string
          rewarded_at: string | null
          status: string
          subscription_id: string | null
        }
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          invite_code: string
          invitee_user_id: string
          inviter_user_id: string
          rewarded_at?: string | null
          status?: string
          subscription_id?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          invite_code?: string
          invitee_user_id?: string
          inviter_user_id?: string
          rewarded_at?: string | null
          status?: string
          subscription_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_invites_invite_code_fkey"
            columns: ["invite_code"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["invite_code"]
          },
          {
            foreignKeyName: "user_invites_invitee_user_id_fkey"
            columns: ["invitee_user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_invites_inviter_user_id_fkey"
            columns: ["inviter_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_notifications: {
        Row: {
          created_at: string
          id: string
          notification_id: string
          read_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          notification_id: string
          read_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notification_id?: string
          read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_notifications_notification_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_notifications_user_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_promotions: {
        Row: {
          applied_at: string | null
          created_at: string | null
          expires_at: string | null
          id: string
          metadata: Json | null
          promotion_code: string
          status: string | null
          stripe_schedule_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          applied_at?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          metadata?: Json | null
          promotion_code: string
          status?: string | null
          stripe_schedule_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          applied_at?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          metadata?: Json | null
          promotion_code?: string
          status?: string | null
          stripe_schedule_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_promotions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_subscription_items: {
        Row: {
          created_at: string | null
          id: string
          metadata: Json | null
          pending_removal_at: string | null
          product_type: string
          quantity: number
          stripe_price_id: string
          stripe_subscription_item_id: string
          subscription_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          metadata?: Json | null
          pending_removal_at?: string | null
          product_type: string
          quantity?: number
          stripe_price_id: string
          stripe_subscription_item_id: string
          subscription_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          metadata?: Json | null
          pending_removal_at?: string | null
          product_type?: string
          quantity?: number
          stripe_price_id?: string
          stripe_subscription_item_id?: string
          subscription_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_subscription_items_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "user_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          canceled_at: string | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          id: string
          metadata: Json | null
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          subscription_schedule_id: string | null
          trial_end: string | null
          trial_start: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          metadata?: Json | null
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          subscription_schedule_id?: string | null
          trial_end?: string | null
          trial_start?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          metadata?: Json | null
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          subscription_schedule_id?: string | null
          trial_end?: string | null
          trial_start?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      webhook_event_logs: {
        Row: {
          completed_at: string | null
          created_at: string
          error_message: string | null
          event_type: string
          failed_at: string | null
          id: string
          metadata: Json | null
          status: string
          stripe_event_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          event_type: string
          failed_at?: string | null
          id?: string
          metadata?: Json | null
          status: string
          stripe_event_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          event_type?: string
          failed_at?: string | null
          id?: string
          metadata?: Json | null
          status?: string
          stripe_event_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      authorized_devices_view: {
        Row: {
          authorized_by: string | null
          created_at: string | null
          device_id: string | null
          expires_at: string | null
          id: string | null
          is_active: boolean | null
          location_id: string | null
          updated_at: string | null
        }
        Insert: {
          authorized_by?: string | null
          created_at?: string | null
          device_id?: string | null
          expires_at?: string | null
          id?: never
          is_active?: boolean | null
          location_id?: string | null
          updated_at?: string | null
        }
        Update: {
          authorized_by?: string | null
          created_at?: string | null
          device_id?: string | null
          expires_at?: string | null
          id?: never
          is_active?: boolean | null
          location_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "devices_authorized_by_fkey"
            columns: ["authorized_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "devices_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "current_location_pricing"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "devices_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      current_location_pricing: {
        Row: {
          base_price: number | null
          final_price: number | null
          interval_count: number | null
          interval_type: string | null
          is_active: boolean | null
          is_override: boolean | null
          location_address: string | null
          location_id: string | null
          location_name: string | null
          plan_description: string | null
          plan_name: string | null
          plan_type: string | null
          product_id: string | null
          stripe_price_id: string | null
        }
        Relationships: []
      }
      legacy_addon_products_compatibility: {
        Row: {
          addon_type: string | null
          created_at: string | null
          description: string | null
          id: string | null
          is_active: boolean | null
          name: string | null
          price_cents: number | null
          stripe_price_id: string | null
          stripe_product_id: string | null
          updated_at: string | null
        }
        Relationships: []
      }
      legacy_membership_plans_compatibility: {
        Row: {
          created_at: string | null
          id: string | null
          included_minutes: number | null
          is_location_specific: boolean | null
          membership_type: string | null
          name: string | null
          price_cents_monthly: number | null
          stripe_price_id: string | null
          stripe_product_id: string | null
          updated_at: string | null
        }
        Relationships: []
      }
      quarantined_commands: {
        Row: {
          command_type: string | null
          created_at: string | null
          device_id: string | null
          error_message: string | null
          id: string | null
          max_retries: number | null
          minutes_since_created: number | null
          payload: Json | null
          retry_count: number | null
          scheduled_at: string | null
          status: string | null
        }
        Insert: {
          command_type?: string | null
          created_at?: string | null
          device_id?: string | null
          error_message?: string | null
          id?: string | null
          max_retries?: number | null
          minutes_since_created?: never
          payload?: Json | null
          retry_count?: number | null
          scheduled_at?: string | null
          status?: string | null
        }
        Update: {
          command_type?: string | null
          created_at?: string | null
          device_id?: string | null
          error_message?: string | null
          id?: string | null
          max_retries?: number | null
          minutes_since_created?: never
          payload?: Json | null
          retry_count?: number | null
          scheduled_at?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "commands_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "authorized_devices_view"
            referencedColumns: ["device_id"]
          },
          {
            foreignKeyName: "commands_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "devices"
            referencedColumns: ["device_id"]
          },
        ]
      }
    }
    Functions: {
      ack_command: { Args: { p_command_id: string }; Returns: boolean }
      activate_user_trial: { Args: { p_user_id: string }; Returns: boolean }
      assign_available_chair:
        | {
            Args: { p_location_id: string; p_user_id: string }
            Returns: {
              chair_number: number
              chair_type: string
              id: string
            }[]
          }
        | {
            Args: { p_location_id: string; p_user_id: string }
            Returns: {
              chair_number: number
              chair_type: string
              id: string
            }[]
          }
      atomic_consume_campaign_coupon: {
        Args: {
          p_coupon_code: string
          p_subscription_id: string
          p_user_id: string
        }
        Returns: Json
      }
      authorize_device: {
        Args: {
          p_authorized_by?: string
          p_device_id: string
          p_expires_days?: number
        }
        Returns: boolean
      }
      bytea_to_text: { Args: { data: string }; Returns: string }
      can_user_scan_chair: {
        Args: { p_location_id: string; p_user_id: string }
        Returns: {
          can_scan: boolean
          queue_position: number
          reason: string
        }[]
      }
      check_location_capacity: {
        Args: { p_location_id: string }
        Returns: {
          active_visits: number
          total_chairs: number
        }[]
      }
      cleanup_duplicate_commands: { Args: never; Returns: string }
      cleanup_expired_addons: { Args: never; Returns: Json }
      cleanup_expired_rate_limits: { Args: never; Returns: number }
      complete_command: {
        Args: { p_command_id: string; p_err?: string; p_success: boolean }
        Returns: boolean
      }
      complete_expired_machine_sessions: { Args: never; Returns: undefined }
      create_machine_session_atomic: {
        Args: {
          p_duration_minutes?: number
          p_machine_id: string
          p_user_id: string
          p_visit_id: string
        }
        Returns: Json
      }
      current_user_role: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role_enum"]
      }
      delete_user_account: { Args: { p_firebase_uid: string }; Returns: Json }
      end_chair_session: { Args: { session_id: string }; Returns: boolean }
      end_machine_session_atomic: {
        Args: { p_session_id: string }
        Returns: Json
      }
      enqueue_command: {
        Args: {
          p_command_type: string
          p_device_id: string
          p_payload?: Json
          p_priority?: number
          p_scheduled_at?: string
        }
        Returns: string
      }
      enqueue_user_atomic: {
        Args: {
          p_location_id: string
          p_user_id: string
          p_user_name?: string
          p_user_phone?: string
          p_visit_id: string
        }
        Returns: {
          estimated_wait_minutes: number
          queue_id: string
          queue_position: number
        }[]
      }
      expire_old_visits: { Args: never; Returns: undefined }
      fix_machine_statuses: { Args: never; Returns: undefined }
      get_current_user_id: { Args: never; Returns: string }
      get_effective_membership_price: {
        Args: {
          p_effective_date?: string
          p_location_id: string
          p_membership_plan_id: string
        }
        Returns: number
      }
      get_location_capacity: {
        Args: { p_location_id: string }
        Returns: {
          active_visits: number
          available_chairs: number
          is_over_capacity: boolean
          total_chairs: number
        }[]
      }
      get_location_pricing: {
        Args: { item_key?: string; location_uuid: string; pricing_type: string }
        Returns: number
      }
      get_machine_status: {
        Args: { p_machine_id: string }
        Returns: {
          active_session_id: string
          availability_status: string
          grace_period_ends_at: string
          id: string
          machine_number: number
          session_expires_at: string
          status: string
        }[]
      }
      get_machines_safe: {
        Args: { loc_id: string }
        Returns: {
          created_at: string
          device_id: string
          id: string
          last_maintenance: string
          location_id: string
          machine_number: number
          machine_type: string
          status: string
          total_usage_minutes: number
          updated_at: string
        }[]
      }
      get_machines_with_sessions: {
        Args: { p_location_id: string }
        Returns: {
          is_occupied: boolean
          machine_id: string
          machine_number: number
          machine_type: string
          minutes_elapsed: number
          minutes_remaining: number
          session_duration_minutes: number
          session_end_time: string
          session_id: string
          session_start_time: string
          session_status: string
        }[]
      }
      get_my_franchise_id: { Args: never; Returns: string }
      get_my_role: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role_enum"]
      }
      get_queue_status: {
        Args: { p_location_id: string; p_user_id: string }
        Returns: {
          estimated_wait_minutes: number
          queue_position: number
          status: string
          total_in_queue: number
        }[]
      }
      get_rate_limit_stats: {
        Args: never
        Returns: {
          active_blocks: number
          combined_limits: number
          ip_limits: number
          newest_entry: string
          oldest_entry: string
          total_active_entries: number
          user_limits: number
        }[]
      }
      get_real_time_machine_status: {
        Args: { p_location_id: string }
        Returns: {
          availability_status: string
          id: string
          machine_number: number
          status: string
        }[]
      }
      has_location_specific_pricing: {
        Args: { p_membership_plan_id: string }
        Returns: boolean
      }
      http: {
        Args: { request: Database["public"]["CompositeTypes"]["http_request"] }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "http_request"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_delete:
        | {
            Args: { uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { content: string; content_type: string; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      http_get:
        | {
            Args: { uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { data: Json; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      http_head: {
        Args: { uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "*"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_header: {
        Args: { field: string; value: string }
        Returns: Database["public"]["CompositeTypes"]["http_header"]
        SetofOptions: {
          from: "*"
          to: "http_header"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_list_curlopt: {
        Args: never
        Returns: {
          curlopt: string
          value: string
        }[]
      }
      http_patch: {
        Args: { content: string; content_type: string; uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "*"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_post:
        | {
            Args: { content: string; content_type: string; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { data: Json; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      http_put: {
        Args: { content: string; content_type: string; uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "*"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_reset_curlopt: { Args: never; Returns: boolean }
      http_set_curlopt: {
        Args: { curlopt: string; value: string }
        Returns: boolean
      }
      is_device_authorized: { Args: { p_device_id: string }; Returns: boolean }
      is_master_admin: { Args: never; Returns: boolean }
      pending_for_device: {
        Args: { p_device_id: string }
        Returns: {
          command_type: string
          created_at: string
          device_id: string
          id: string
          payload: Json
          priority: number
          scheduled_at: string
        }[]
      }
      pending_for_device_debug: {
        Args: { p_device_id: string }
        Returns: {
          command_type: string
          created_at: string
          debug_info: Json
          device_id: string
          id: string
          payload: Json
          priority: number
          scheduled_at: string
        }[]
      }
      redeem_user_trial: { Args: { p_user_id: string }; Returns: boolean }
      request_chair_session: {
        Args: {
          p_location_id: string
          p_minutes?: number
          p_user_id: string
          p_visit_id: string
        }
        Returns: Json
      }
      revoke_device_authorization: {
        Args: { p_device_id: string }
        Returns: boolean
      }
      text_to_bytea: { Args: { data: string }; Returns: string }
      unstick_commands: { Args: never; Returns: string }
      urlencode:
        | { Args: { data: Json }; Returns: string }
        | {
            Args: { string: string }
            Returns: {
              error: true
            } & "Could not choose the best candidate function between: public.urlencode(string => bytea), public.urlencode(string => varchar). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
          }
        | {
            Args: { string: string }
            Returns: {
              error: true
            } & "Could not choose the best candidate function between: public.urlencode(string => bytea), public.urlencode(string => varchar). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
          }
      validate_and_claim_campaign_offer: {
        Args: { p_email: string; p_user_id: string }
        Returns: Json
      }
    }
    Enums: {
      addon_type_enum:
        | "water_fountain"
        | "oxygen_capsule"
        | "premium_locker"
        | "extended_hours"
      commission_type_enum: "percentage" | "fixed"
      door_event_enum: "entry" | "exit" | "denied"
      franchise_status_enum: "active" | "inactive" | "suspended" | "terminated"
      machine_status_enum: "available" | "occupied" | "maintenance" | "offline"
      machine_type_enum: "massage_chair" | "oxygen_capsule" | "water_server"
      membership_type_enum: "basic" | "premium" | "vip"
      owner_type_enum: "individual" | "business"
      payment_status_enum:
        | "pending"
        | "requires_action"
        | "completed"
        | "failed"
        | "refunded"
      product_type_enum: "membership" | "addon" | "one_time"
      queue_status_enum: "waiting" | "assigned" | "cancelled" | "completed"
      session_status_enum:
        | "active"
        | "completed"
        | "cancelled"
        | "expired"
        | "error"
      session_type_enum: "subscription" | "trial" | "one_time"
      subscription_status_enum: "active" | "inactive" | "cancelled"
      trial_status_enum: "not_started" | "active" | "expired" | "completed"
      user_role_enum: "master_admin" | "franchisee" | "staff" | "customer"
    }
    CompositeTypes: {
      http_header: {
        field: string | null
        value: string | null
      }
      http_request: {
        method: unknown
        uri: string | null
        headers: Database["public"]["CompositeTypes"]["http_header"][] | null
        content_type: string | null
        content: string | null
      }
      http_response: {
        status: number | null
        content_type: string | null
        headers: Database["public"]["CompositeTypes"]["http_header"][] | null
        content: string | null
      }
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      addon_type_enum: [
        "water_fountain",
        "oxygen_capsule",
        "premium_locker",
        "extended_hours",
      ],
      commission_type_enum: ["percentage", "fixed"],
      door_event_enum: ["entry", "exit", "denied"],
      franchise_status_enum: ["active", "inactive", "suspended", "terminated"],
      machine_status_enum: ["available", "occupied", "maintenance", "offline"],
      machine_type_enum: ["massage_chair", "oxygen_capsule", "water_server"],
      membership_type_enum: ["basic", "premium", "vip"],
      owner_type_enum: ["individual", "business"],
      payment_status_enum: [
        "pending",
        "requires_action",
        "completed",
        "failed",
        "refunded",
      ],
      product_type_enum: ["membership", "addon", "one_time"],
      queue_status_enum: ["waiting", "assigned", "cancelled", "completed"],
      session_status_enum: [
        "active",
        "completed",
        "cancelled",
        "expired",
        "error",
      ],
      session_type_enum: ["subscription", "trial", "one_time"],
      subscription_status_enum: ["active", "inactive", "cancelled"],
      trial_status_enum: ["not_started", "active", "expired", "completed"],
      user_role_enum: ["master_admin", "franchisee", "staff", "customer"],
    },
  },
} as const
