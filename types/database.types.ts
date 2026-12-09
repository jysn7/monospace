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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          body: string | null
          company_id: string | null
          contact_id: string | null
          created_at: string
          deal_id: string | null
          id: string
          occurred_at: string
          organization_id: string
          type: Database["public"]["Enums"]["activity_type"]
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          company_id?: string | null
          contact_id?: string | null
          created_at?: string
          deal_id?: string | null
          id?: string
          occurred_at?: string
          organization_id: string
          type?: Database["public"]["Enums"]["activity_type"]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          body?: string | null
          company_id?: string | null
          contact_id?: string | null
          created_at?: string
          deal_id?: string | null
          id?: string
          occurred_at?: string
          organization_id?: string
          type?: Database["public"]["Enums"]["activity_type"]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activities_organization_id_company_id_fkey"
            columns: ["organization_id", "company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "activities_organization_id_contact_id_fkey"
            columns: ["organization_id", "contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "activities_organization_id_deal_id_fkey"
            columns: ["organization_id", "deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "activities_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_user_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: number
          new_data: Json | null
          old_data: Json | null
          organization_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_user_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: never
          new_data?: Json | null
          old_data?: Json | null
          organization_id?: string | null
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: never
          new_data?: Json | null
          old_data?: Json | null
          organization_id?: string | null
        }
        Relationships: []
      }
      case_studies: {
        Row: {
          body: string | null
          client_name: string | null
          company_id: string | null
          created_at: string
          duration_days: number | null
          hero_file_id: string | null
          id: string
          industry: string | null
          live_url: string | null
          organization_id: string
          published_at: string | null
          slug: string
          sort_order: number
          started_on: string | null
          status: Database["public"]["Enums"]["content_status"]
          summary: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          client_name?: string | null
          company_id?: string | null
          created_at?: string
          duration_days?: number | null
          hero_file_id?: string | null
          id?: string
          industry?: string | null
          live_url?: string | null
          organization_id: string
          published_at?: string | null
          slug: string
          sort_order?: number
          started_on?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          body?: string | null
          client_name?: string | null
          company_id?: string | null
          created_at?: string
          duration_days?: number | null
          hero_file_id?: string | null
          id?: string
          industry?: string | null
          live_url?: string | null
          organization_id?: string
          published_at?: string | null
          slug?: string
          sort_order?: number
          started_on?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_studies_organization_id_company_id_fkey"
            columns: ["organization_id", "company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "case_studies_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_studies_organization_id_hero_file_id_fkey"
            columns: ["organization_id", "hero_file_id"]
            isOneToOne: false
            referencedRelation: "files"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      case_study_metrics: {
        Row: {
          after_value: number | null
          before_value: number | null
          case_study_id: string
          created_at: string
          id: string
          label: string
          organization_id: string
          sort_order: number
          unit: string | null
          updated_at: string
          value_numeric: number | null
        }
        ComputedFields: never
        Insert: {
          after_value?: number | null
          before_value?: number | null
          case_study_id: string
          created_at?: string
          id?: string
          label: string
          organization_id: string
          sort_order?: number
          unit?: string | null
          updated_at?: string
          value_numeric?: number | null
        }
        Update: {
          after_value?: number | null
          before_value?: number | null
          case_study_id?: string
          created_at?: string
          id?: string
          label?: string
          organization_id?: string
          sort_order?: number
          unit?: string | null
          updated_at?: string
          value_numeric?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "case_study_metrics_organization_id_case_study_id_fkey"
            columns: ["organization_id", "case_study_id"]
            isOneToOne: false
            referencedRelation: "case_studies"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      case_study_technologies: {
        Row: {
          case_study_id: string
          organization_id: string
          technology_id: string
        }
        ComputedFields: never
        Insert: {
          case_study_id: string
          organization_id: string
          technology_id: string
        }
        Update: {
          case_study_id?: string
          organization_id?: string
          technology_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_study_technologies_organization_id_case_study_id_fkey"
            columns: ["organization_id", "case_study_id"]
            isOneToOne: false
            referencedRelation: "case_studies"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "case_study_technologies_organization_id_technology_id_fkey"
            columns: ["organization_id", "technology_id"]
            isOneToOne: false
            referencedRelation: "technologies"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      companies: {
        Row: {
          city: string | null
          created_at: string
          deleted_at: string | null
          id: string
          industry: string | null
          lifecycle_stage: Database["public"]["Enums"]["lifecycle_stage"]
          name: string
          notes: string | null
          organization_id: string
          owner_user_id: string | null
          source_id: string | null
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          industry?: string | null
          lifecycle_stage?: Database["public"]["Enums"]["lifecycle_stage"]
          name: string
          notes?: string | null
          organization_id: string
          owner_user_id?: string | null
          source_id?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          city?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          industry?: string | null
          lifecycle_stage?: Database["public"]["Enums"]["lifecycle_stage"]
          name?: string
          notes?: string | null
          organization_id?: string
          owner_user_id?: string | null
          source_id?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "companies_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "companies_organization_id_owner_user_id_fkey"
            columns: ["organization_id", "owner_user_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["organization_id", "user_id"]
          },
          {
            foreignKeyName: "companies_organization_id_source_id_fkey"
            columns: ["organization_id", "source_id"]
            isOneToOne: false
            referencedRelation: "lead_sources"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      company_members: {
        Row: {
          company_id: string
          created_at: string
          id: string
          invited_by: string | null
          organization_id: string
          role: Database["public"]["Enums"]["client_role"]
          status: Database["public"]["Enums"]["member_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          invited_by?: string | null
          organization_id: string
          role?: Database["public"]["Enums"]["client_role"]
          status?: Database["public"]["Enums"]["member_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          invited_by?: string | null
          organization_id?: string
          role?: Database["public"]["Enums"]["client_role"]
          status?: Database["public"]["Enums"]["member_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_members_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_members_organization_id_company_id_fkey"
            columns: ["organization_id", "company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "company_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_consents: {
        Row: {
          captured_at: string
          channel: string | null
          contact_id: string
          created_at: string
          evidence: NonNullable<Json>
          id: string
          organization_id: string
          purpose: Database["public"]["Enums"]["consent_purpose"]
          source: string | null
          status: Database["public"]["Enums"]["consent_status"]
        }
        ComputedFields: never
        Insert: {
          captured_at?: string
          channel?: string | null
          contact_id: string
          created_at?: string
          evidence?: NonNullable<Json>
          id?: string
          organization_id: string
          purpose: Database["public"]["Enums"]["consent_purpose"]
          source?: string | null
          status: Database["public"]["Enums"]["consent_status"]
        }
        Update: {
          captured_at?: string
          channel?: string | null
          contact_id?: string
          created_at?: string
          evidence?: NonNullable<Json>
          id?: string
          organization_id?: string
          purpose?: Database["public"]["Enums"]["consent_purpose"]
          source?: string | null
          status?: Database["public"]["Enums"]["consent_status"]
        }
        Relationships: [
          {
            foreignKeyName: "contact_consents_organization_id_contact_id_fkey"
            columns: ["organization_id", "contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      contacts: {
        Row: {
          company_id: string
          created_at: string
          deleted_at: string | null
          email: string | null
          full_name: string
          id: string
          is_primary: boolean
          job_title: string | null
          organization_id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          deleted_at?: string | null
          email?: string | null
          full_name: string
          id?: string
          is_primary?: boolean
          job_title?: string | null
          organization_id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          deleted_at?: string | null
          email?: string | null
          full_name?: string
          id?: string
          is_primary?: boolean
          job_title?: string | null
          organization_id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contacts_organization_id_company_id_fkey"
            columns: ["organization_id", "company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      deal_items: {
        Row: {
          created_at: string
          deal_id: string
          description: string
          id: string
          organization_id: string
          package_price_id: string | null
          qty: number
          sort_order: number
          unit_amount_cents: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deal_id: string
          description: string
          id?: string
          organization_id: string
          package_price_id?: string | null
          qty?: number
          sort_order?: number
          unit_amount_cents: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          deal_id?: string
          description?: string
          id?: string
          organization_id?: string
          package_price_id?: string | null
          qty?: number
          sort_order?: number
          unit_amount_cents?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "deal_items_organization_id_deal_id_fkey"
            columns: ["organization_id", "deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "deal_items_organization_id_package_price_id_fkey"
            columns: ["organization_id", "package_price_id"]
            isOneToOne: false
            referencedRelation: "package_prices"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      deal_stage_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          deal_id: string
          from_stage_id: string | null
          id: string
          organization_id: string
          to_stage_id: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          deal_id: string
          from_stage_id?: string | null
          id?: string
          organization_id: string
          to_stage_id: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          deal_id?: string
          from_stage_id?: string | null
          id?: string
          organization_id?: string
          to_stage_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deal_stage_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_stage_history_organization_id_deal_id_fkey"
            columns: ["organization_id", "deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "deal_stage_history_organization_id_from_stage_id_fkey"
            columns: ["organization_id", "from_stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "deal_stage_history_organization_id_to_stage_id_fkey"
            columns: ["organization_id", "to_stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      deals: {
        Row: {
          closed_at: string | null
          company_id: string
          created_at: string
          currency: string
          deleted_at: string | null
          expected_close_date: string | null
          id: string
          lost_reason_id: string | null
          organization_id: string
          owner_user_id: string | null
          pipeline_id: string
          stage_id: string
          status: Database["public"]["Enums"]["deal_status"]
          title: string
          updated_at: string
          value_monthly_cents: number
          value_once_off_cents: number
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          company_id: string
          created_at?: string
          currency?: string
          deleted_at?: string | null
          expected_close_date?: string | null
          id?: string
          lost_reason_id?: string | null
          organization_id: string
          owner_user_id?: string | null
          pipeline_id: string
          stage_id: string
          status?: Database["public"]["Enums"]["deal_status"]
          title: string
          updated_at?: string
          value_monthly_cents?: number
          value_once_off_cents?: number
        }
        Update: {
          closed_at?: string | null
          company_id?: string
          created_at?: string
          currency?: string
          deleted_at?: string | null
          expected_close_date?: string | null
          id?: string
          lost_reason_id?: string | null
          organization_id?: string
          owner_user_id?: string | null
          pipeline_id?: string
          stage_id?: string
          status?: Database["public"]["Enums"]["deal_status"]
          title?: string
          updated_at?: string
          value_monthly_cents?: number
          value_once_off_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "deals_organization_id_company_id_fkey"
            columns: ["organization_id", "company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "deals_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_organization_id_lost_reason_id_fkey"
            columns: ["organization_id", "lost_reason_id"]
            isOneToOne: false
            referencedRelation: "lost_reasons"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "deals_organization_id_owner_user_id_fkey"
            columns: ["organization_id", "owner_user_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["organization_id", "user_id"]
          },
          {
            foreignKeyName: "deals_organization_id_pipeline_id_fkey"
            columns: ["organization_id", "pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "deals_pipeline_id_stage_id_fkey"
            columns: ["pipeline_id", "stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["pipeline_id", "id"]
          },
        ]
      }
      document_sequences: {
        Row: {
          doc_type: string
          next_number: number
          organization_id: string
          padding: number
          prefix: string
        }
        ComputedFields: never
        Insert: {
          doc_type: string
          next_number?: number
          organization_id: string
          padding?: number
          prefix?: string
        }
        Update: {
          doc_type?: string
          next_number?: number
          organization_id?: string
          padding?: number
          prefix?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_sequences_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      files: {
        Row: {
          bucket: string
          checksum: string | null
          company_id: string | null
          created_at: string
          id: string
          mime_type: string | null
          name: string
          organization_id: string
          path: string
          project_id: string | null
          size_bytes: number | null
          updated_at: string
          uploaded_by: string | null
          visibility: Database["public"]["Enums"]["file_visibility"]
        }
        ComputedFields: never
        Insert: {
          bucket: string
          checksum?: string | null
          company_id?: string | null
          created_at?: string
          id?: string
          mime_type?: string | null
          name: string
          organization_id: string
          path: string
          project_id?: string | null
          size_bytes?: number | null
          updated_at?: string
          uploaded_by?: string | null
          visibility: Database["public"]["Enums"]["file_visibility"]
        }
        Update: {
          bucket?: string
          checksum?: string | null
          company_id?: string | null
          created_at?: string
          id?: string
          mime_type?: string | null
          name?: string
          organization_id?: string
          path?: string
          project_id?: string | null
          size_bytes?: number | null
          updated_at?: string
          uploaded_by?: string | null
          visibility?: Database["public"]["Enums"]["file_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "files_organization_id_company_id_fkey"
            columns: ["organization_id", "company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "files_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "files_project_fk"
            columns: ["project_id", "company_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "company_id"]
          },
          {
            foreignKeyName: "files_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      form_submissions: {
        Row: {
          consent_snapshot: NonNullable<Json>
          converted_company_id: string | null
          created_at: string
          form_key: string
          id: string
          organization_id: string
          payload: NonNullable<Json>
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          consent_snapshot?: NonNullable<Json>
          converted_company_id?: string | null
          created_at?: string
          form_key: string
          id?: string
          organization_id: string
          payload: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Update: {
          consent_snapshot?: NonNullable<Json>
          converted_company_id?: string | null
          created_at?: string
          form_key?: string
          id?: string
          organization_id?: string
          payload?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "form_submissions_organization_id_converted_company_id_fkey"
            columns: ["organization_id", "converted_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "form_submissions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      hourly_rates: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          id: string
          label: string
          organization_id: string
          service_id: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          currency: string
          id?: string
          label: string
          organization_id: string
          service_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          id?: string
          label?: string
          organization_id?: string
          service_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hourly_rates_organization_id_service_id_fkey"
            columns: ["organization_id", "service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          access: NonNullable<Json>
          company_id: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string | null
          job_title: string | null
          kind: Database["public"]["Enums"]["invitation_kind"]
          organization_id: string
          role: Database["public"]["Enums"]["member_role"] | null
          status: Database["public"]["Enums"]["invitation_status"]
          token_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          access?: NonNullable<Json>
          company_id?: string | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
          invited_by?: string | null
          job_title?: string | null
          kind: Database["public"]["Enums"]["invitation_kind"]
          organization_id: string
          role?: Database["public"]["Enums"]["member_role"] | null
          status?: Database["public"]["Enums"]["invitation_status"]
          token_hash: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          access?: NonNullable<Json>
          company_id?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          job_title?: string | null
          kind?: Database["public"]["Enums"]["invitation_kind"]
          organization_id?: string
          role?: Database["public"]["Enums"]["member_role"] | null
          status?: Database["public"]["Enums"]["invitation_status"]
          token_hash?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitations_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_organization_id_company_id_fkey"
            columns: ["organization_id", "company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "invitations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_items: {
        Row: {
          company_id: string
          created_at: string
          description: string
          id: string
          invoice_id: string
          line_subtotal_cents: number | null
          line_tax_cents: number | null
          organization_id: string
          qty: number
          sort_order: number
          tax_bps: number
          unit_amount_cents: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          description: string
          id?: string
          invoice_id: string
          line_subtotal_cents?: never
          line_tax_cents?: never
          organization_id: string
          qty?: number
          sort_order?: number
          tax_bps?: number
          unit_amount_cents: number
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string
          id?: string
          invoice_id?: string
          line_subtotal_cents?: never
          line_tax_cents?: never
          organization_id?: string
          qty?: number
          sort_order?: number
          tax_bps?: number
          unit_amount_cents?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_company_id_fkey"
            columns: ["invoice_id", "company_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id", "company_id"]
          },
          {
            foreignKeyName: "invoice_items_organization_id_invoice_id_fkey"
            columns: ["organization_id", "invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount_paid_cents: number
          company_id: string
          created_at: string
          created_by: string | null
          currency: string
          due_on: string | null
          id: string
          issued_on: string | null
          notes: string | null
          number: string | null
          organization_id: string
          paid_at: string | null
          pdf_file_id: string | null
          project_id: string | null
          status: Database["public"]["Enums"]["invoice_status"]
          subtotal_cents: number
          tax_cents: number
          total_cents: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_paid_cents?: number
          company_id: string
          created_at?: string
          created_by?: string | null
          currency?: string
          due_on?: string | null
          id?: string
          issued_on?: string | null
          notes?: string | null
          number?: string | null
          organization_id: string
          paid_at?: string | null
          pdf_file_id?: string | null
          project_id?: string | null
          status?: Database["public"]["Enums"]["invoice_status"]
          subtotal_cents?: number
          tax_cents?: number
          total_cents?: number
          updated_at?: string
        }
        Update: {
          amount_paid_cents?: number
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          due_on?: string | null
          id?: string
          issued_on?: string | null
          notes?: string | null
          number?: string | null
          organization_id?: string
          paid_at?: string | null
          pdf_file_id?: string | null
          project_id?: string | null
          status?: Database["public"]["Enums"]["invoice_status"]
          subtotal_cents?: number
          tax_cents?: number
          total_cents?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_organization_id_company_id_fkey"
            columns: ["organization_id", "company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "invoices_organization_id_pdf_file_id_fkey"
            columns: ["organization_id", "pdf_file_id"]
            isOneToOne: false
            referencedRelation: "files"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "invoices_project_id_company_id_fkey"
            columns: ["project_id", "company_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "company_id"]
          },
        ]
      }
      lead_sources: {
        Row: {
          created_at: string
          id: string
          name: string
          organization_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          organization_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          organization_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_sources_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      lost_reasons: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          organization_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          organization_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          organization_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lost_reasons_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_access: {
        Row: {
          created_at: string
          id: string
          level: Database["public"]["Enums"]["access_level"]
          membership_id: string
          module_key: string
          organization_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          level?: Database["public"]["Enums"]["access_level"]
          membership_id: string
          module_key: string
          organization_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          level?: Database["public"]["Enums"]["access_level"]
          membership_id?: string
          module_key?: string
          organization_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_access_module_key_fkey"
            columns: ["module_key"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "membership_access_organization_id_membership_id_fkey"
            columns: ["organization_id", "membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      memberships: {
        Row: {
          created_at: string
          id: string
          invited_by: string | null
          job_title: string | null
          organization_id: string
          role: Database["public"]["Enums"]["member_role"]
          status: Database["public"]["Enums"]["member_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invited_by?: string | null
          job_title?: string | null
          organization_id: string
          role?: Database["public"]["Enums"]["member_role"]
          status?: Database["public"]["Enums"]["member_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invited_by?: string | null
          job_title?: string | null
          organization_id?: string
          role?: Database["public"]["Enums"]["member_role"]
          status?: Database["public"]["Enums"]["member_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      message_threads: {
        Row: {
          company_id: string
          created_at: string
          id: string
          organization_id: string
          project_id: string | null
          request_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          organization_id: string
          project_id?: string | null
          request_id?: string | null
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          organization_id?: string
          project_id?: string | null
          request_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_threads_organization_id_company_id_fkey"
            columns: ["organization_id", "company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "message_threads_project_id_company_id_fkey"
            columns: ["project_id", "company_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "company_id"]
          },
          {
            foreignKeyName: "message_threads_request_id_company_id_fkey"
            columns: ["request_id", "company_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id", "company_id"]
          },
        ]
      }
      messages: {
        Row: {
          author_user_id: string | null
          body: string
          company_id: string
          created_at: string
          edited_at: string | null
          id: string
          is_internal: boolean
          organization_id: string
          thread_id: string
        }
        ComputedFields: never
        Insert: {
          author_user_id?: string | null
          body: string
          company_id: string
          created_at?: string
          edited_at?: string | null
          id?: string
          is_internal?: boolean
          organization_id: string
          thread_id: string
        }
        Update: {
          author_user_id?: string | null
          body?: string
          company_id?: string
          created_at?: string
          edited_at?: string | null
          id?: string
          is_internal?: boolean
          organization_id?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_author_user_id_fkey"
            columns: ["author_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_organization_id_thread_id_fkey"
            columns: ["organization_id", "thread_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "messages_thread_id_company_id_fkey"
            columns: ["thread_id", "company_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["id", "company_id"]
          },
        ]
      }
      modules: {
        Row: {
          key: string
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          key: string
          name: string
          sort_order?: number
        }
        Update: {
          key?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      organization_settings: {
        Row: {
          created_at: string
          id: string
          is_public: boolean
          key: string
          organization_id: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_public?: boolean
          key: string
          organization_id: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          is_public?: boolean
          key?: string
          organization_id?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "organization_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          default_currency: string
          id: string
          name: string
          plan: string
          slug: string
          status: string
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_currency?: string
          id?: string
          name: string
          plan?: string
          slug: string
          status?: string
          timezone?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          default_currency?: string
          id?: string
          name?: string
          plan?: string
          slug?: string
          status?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      package_features: {
        Row: {
          created_at: string
          feature: string
          id: string
          organization_id: string
          package_id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feature: string
          id?: string
          organization_id: string
          package_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          feature?: string
          id?: string
          organization_id?: string
          package_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "package_features_organization_id_package_id_fkey"
            columns: ["organization_id", "package_id"]
            isOneToOne: false
            referencedRelation: "service_packages"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      package_prices: {
        Row: {
          amount_cents: number
          billing_interval: Database["public"]["Enums"]["billing_period"] | null
          billing_type: Database["public"]["Enums"]["billing_type"]
          created_at: string
          currency: string
          id: string
          is_from_price: boolean
          organization_id: string
          package_id: string
          updated_at: string
          valid_from: string
          valid_to: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          billing_interval?:
            | Database["public"]["Enums"]["billing_period"]
            | null
          billing_type: Database["public"]["Enums"]["billing_type"]
          created_at?: string
          currency: string
          id?: string
          is_from_price?: boolean
          organization_id: string
          package_id: string
          updated_at?: string
          valid_from?: string
          valid_to?: string | null
        }
        Update: {
          amount_cents?: number
          billing_interval?:
            | Database["public"]["Enums"]["billing_period"]
            | null
          billing_type?: Database["public"]["Enums"]["billing_type"]
          created_at?: string
          currency?: string
          id?: string
          is_from_price?: boolean
          organization_id?: string
          package_id?: string
          updated_at?: string
          valid_from?: string
          valid_to?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "package_prices_organization_id_package_id_fkey"
            columns: ["organization_id", "package_id"]
            isOneToOne: false
            referencedRelation: "service_packages"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_cents: number
          channel: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency: string
          fees_cents: number | null
          gateway_response: string | null
          id: string
          invoice_id: string
          organization_id: string
          paid_at: string | null
          provider: string
          provider_reference: string
          provider_txn_id: string | null
          raw: Json | null
          status: Database["public"]["Enums"]["payment_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          channel?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency: string
          fees_cents?: number | null
          gateway_response?: string | null
          id?: string
          invoice_id: string
          organization_id: string
          paid_at?: string | null
          provider?: string
          provider_reference: string
          provider_txn_id?: string | null
          raw?: Json | null
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          channel?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          fees_cents?: number | null
          gateway_response?: string | null
          id?: string
          invoice_id?: string
          organization_id?: string
          paid_at?: string | null
          provider?: string
          provider_reference?: string
          provider_txn_id?: string | null
          raw?: Json | null
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_invoice_id_company_id_fkey"
            columns: ["invoice_id", "company_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id", "company_id"]
          },
          {
            foreignKeyName: "payments_organization_id_invoice_id_fkey"
            columns: ["organization_id", "invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      pipeline_stages: {
        Row: {
          created_at: string
          id: string
          is_lost: boolean
          is_won: boolean
          name: string
          organization_id: string
          pipeline_id: string
          probability_pct: number
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_lost?: boolean
          is_won?: boolean
          name: string
          organization_id: string
          pipeline_id: string
          probability_pct?: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_lost?: boolean
          is_won?: boolean
          name?: string
          organization_id?: string
          pipeline_id?: string
          probability_pct?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_stages_organization_id_pipeline_id_fkey"
            columns: ["organization_id", "pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      pipelines: {
        Row: {
          created_at: string
          id: string
          is_default: boolean
          name: string
          organization_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_default?: boolean
          name: string
          organization_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_default?: boolean
          name?: string
          organization_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipelines_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          must_change_password: boolean
          password_expires_at: string | null
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id: string
          must_change_password?: boolean
          password_expires_at?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          must_change_password?: boolean
          password_expires_at?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      project_milestones: {
        Row: {
          company_id: string
          completed_at: string | null
          created_at: string
          due_on: string | null
          id: string
          name: string
          organization_id: string
          project_id: string
          sort_order: number
          stage: Database["public"]["Enums"]["milestone_stage"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          completed_at?: string | null
          created_at?: string
          due_on?: string | null
          id?: string
          name: string
          organization_id: string
          project_id: string
          sort_order?: number
          stage: Database["public"]["Enums"]["milestone_stage"]
          updated_at?: string
        }
        Update: {
          company_id?: string
          completed_at?: string | null
          created_at?: string
          due_on?: string | null
          id?: string
          name?: string
          organization_id?: string
          project_id?: string
          sort_order?: number
          stage?: Database["public"]["Enums"]["milestone_stage"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_milestones_organization_id_project_id_fkey"
            columns: ["organization_id", "project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "project_milestones_project_id_company_id_fkey"
            columns: ["project_id", "company_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "company_id"]
          },
        ]
      }
      projects: {
        Row: {
          company_id: string
          created_at: string
          deal_id: string | null
          deleted_at: string | null
          due_on: string | null
          id: string
          name: string
          notes: string | null
          organization_id: string
          owner_user_id: string | null
          starts_on: string | null
          status: Database["public"]["Enums"]["project_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          deal_id?: string | null
          deleted_at?: string | null
          due_on?: string | null
          id?: string
          name: string
          notes?: string | null
          organization_id: string
          owner_user_id?: string | null
          starts_on?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          deal_id?: string | null
          deleted_at?: string | null
          due_on?: string | null
          id?: string
          name?: string
          notes?: string | null
          organization_id?: string
          owner_user_id?: string | null
          starts_on?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_organization_id_company_id_fkey"
            columns: ["organization_id", "company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "projects_organization_id_deal_id_fkey"
            columns: ["organization_id", "deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "projects_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_organization_id_owner_user_id_fkey"
            columns: ["organization_id", "owner_user_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["organization_id", "user_id"]
          },
        ]
      }
      publishable_tables: {
        Row: {
          module_key: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          module_key?: string
          table_name: string
        }
        Update: {
          module_key?: string
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "publishable_tables_module_key_fkey"
            columns: ["module_key"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["key"]
          },
        ]
      }
      requests: {
        Row: {
          assignee_id: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          organization_id: string
          priority: Database["public"]["Enums"]["request_priority"]
          project_id: string | null
          status: Database["public"]["Enums"]["request_status"]
          title: string
          type: Database["public"]["Enums"]["request_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          organization_id: string
          priority?: Database["public"]["Enums"]["request_priority"]
          project_id?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          title: string
          type?: Database["public"]["Enums"]["request_type"]
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          organization_id?: string
          priority?: Database["public"]["Enums"]["request_priority"]
          project_id?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          title?: string
          type?: Database["public"]["Enums"]["request_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "requests_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_organization_id_assignee_id_fkey"
            columns: ["organization_id", "assignee_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["organization_id", "user_id"]
          },
          {
            foreignKeyName: "requests_organization_id_company_id_fkey"
            columns: ["organization_id", "company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "requests_project_id_company_id_fkey"
            columns: ["project_id", "company_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "company_id"]
          },
        ]
      }
      role_preset_access: {
        Row: {
          created_at: string
          id: string
          level: Database["public"]["Enums"]["access_level"]
          module_key: string
          organization_id: string
          preset_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          level?: Database["public"]["Enums"]["access_level"]
          module_key: string
          organization_id: string
          preset_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          level?: Database["public"]["Enums"]["access_level"]
          module_key?: string
          organization_id?: string
          preset_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_preset_access_module_key_fkey"
            columns: ["module_key"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "role_preset_access_organization_id_preset_id_fkey"
            columns: ["organization_id", "preset_id"]
            isOneToOne: false
            referencedRelation: "role_presets"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      role_presets: {
        Row: {
          created_at: string
          id: string
          name: string
          organization_id: string
          role: Database["public"]["Enums"]["member_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          organization_id: string
          role?: Database["public"]["Enums"]["member_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          organization_id?: string
          role?: Database["public"]["Enums"]["member_role"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_presets_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      service_packages: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_highlighted: boolean
          name: string
          organization_id: string
          published_at: string | null
          service_id: string
          slug: string
          sort_order: number
          status: Database["public"]["Enums"]["content_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_highlighted?: boolean
          name: string
          organization_id: string
          published_at?: string | null
          service_id: string
          slug: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_highlighted?: boolean
          name?: string
          organization_id?: string
          published_at?: string | null
          service_id?: string
          slug?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_packages_organization_id_service_id_fkey"
            columns: ["organization_id", "service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      services: {
        Row: {
          created_at: string
          id: string
          organization_id: string
          published_at: string | null
          slug: string
          sort_order: number
          status: Database["public"]["Enums"]["content_status"]
          subtitle: string | null
          summary: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          organization_id: string
          published_at?: string | null
          slug: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          subtitle?: string | null
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          organization_id?: string
          published_at?: string | null
          slug?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          subtitle?: string | null
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressions: {
        Row: {
          created_at: string
          id: string
          identifier: string
          organization_id: string
          reason: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          identifier: string
          organization_id: string
          reason?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          identifier?: string
          organization_id?: string
          reason?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "suppressions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          assignee_id: string | null
          company_id: string | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          deal_id: string | null
          due_at: string | null
          id: string
          organization_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          company_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          deal_id?: string | null
          due_at?: string | null
          id?: string
          organization_id: string
          title: string
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          company_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          deal_id?: string | null
          due_at?: string | null
          id?: string
          organization_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_organization_id_assignee_id_fkey"
            columns: ["organization_id", "assignee_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["organization_id", "user_id"]
          },
          {
            foreignKeyName: "tasks_organization_id_company_id_fkey"
            columns: ["organization_id", "company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "tasks_organization_id_deal_id_fkey"
            columns: ["organization_id", "deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      team_members: {
        Row: {
          bio: string | null
          created_at: string
          id: string
          name: string
          organization_id: string
          photo_file_id: string | null
          published_at: string | null
          role_title: string | null
          sort_order: number
          status: Database["public"]["Enums"]["content_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          id?: string
          name: string
          organization_id: string
          photo_file_id?: string | null
          published_at?: string | null
          role_title?: string | null
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          id?: string
          name?: string
          organization_id?: string
          photo_file_id?: string | null
          published_at?: string | null
          role_title?: string | null
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_organization_id_photo_file_id_fkey"
            columns: ["organization_id", "photo_file_id"]
            isOneToOne: false
            referencedRelation: "files"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      technologies: {
        Row: {
          created_at: string
          id: string
          name: string
          organization_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          organization_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          organization_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "technologies_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      testimonials: {
        Row: {
          author_name: string
          author_role: string | null
          case_study_id: string | null
          company_name: string | null
          created_at: string
          id: string
          organization_id: string
          published_at: string | null
          quote: string
          sort_order: number
          status: Database["public"]["Enums"]["content_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_name: string
          author_role?: string | null
          case_study_id?: string | null
          company_name?: string | null
          created_at?: string
          id?: string
          organization_id: string
          published_at?: string | null
          quote: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
        }
        Update: {
          author_name?: string
          author_role?: string | null
          case_study_id?: string | null
          company_name?: string | null
          created_at?: string
          id?: string
          organization_id?: string
          published_at?: string | null
          quote?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "testimonials_organization_id_case_study_id_fkey"
            columns: ["organization_id", "case_study_id"]
            isOneToOne: false
            referencedRelation: "case_studies"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "testimonials_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      webhook_events: {
        Row: {
          dedupe_key: string
          error: string | null
          event_type: string
          id: string
          organization_id: string | null
          payload: NonNullable<Json>
          processed_at: string | null
          provider: string
          received_at: string
          signature_valid: boolean
        }
        ComputedFields: never
        Insert: {
          dedupe_key: string
          error?: string | null
          event_type: string
          id?: string
          organization_id?: string | null
          payload: NonNullable<Json>
          processed_at?: string | null
          provider: string
          received_at?: string
          signature_valid: boolean
        }
        Update: {
          dedupe_key?: string
          error?: string | null
          event_type?: string
          id?: string
          organization_id?: string | null
          payload?: NonNullable<Json>
          processed_at?: string | null
          provider?: string
          received_at?: string
          signature_valid?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "webhook_events_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_invitation: { Args: { p_token: string }; Returns: Json }
      add_deal_item: {
        Args: {
          p_deal: string
          p_description: string
          p_qty: number
          p_unit_amount_cents: number
        }
        Returns: string
      }
      assign_company_to_me: { Args: { p_company: string }; Returns: undefined }
      assign_deal_to_me: { Args: { p_deal: string }; Returns: undefined }
      bulk_assign_companies: {
        Args: { p_company_ids: string[]; p_owner?: string }
        Returns: number
      }
      bulk_assign_deals: {
        Args: { p_deal_ids: string[]; p_owner?: string }
        Returns: number
      }
      bulk_delete_companies: {
        Args: { p_company_ids: string[] }
        Returns: number
      }
      bulk_delete_contacts: {
        Args: { p_contact_ids: string[] }
        Returns: number
      }
      bulk_delete_deals: { Args: { p_deal_ids: string[] }; Returns: number }
      complete_task: { Args: { p_task: string }; Returns: undefined }
      convert_submission: {
        Args: { p_company_name: string; p_submission: string }
        Returns: string
      }
      create_activity: {
        Args: {
          p_body?: string
          p_company?: string
          p_contact?: string
          p_deal?: string
          p_type?: Database["public"]["Enums"]["activity_type"]
        }
        Returns: string
      }
      create_company: {
        Args: { p_name: string; p_org: string }
        Returns: string
      }
      create_contact: {
        Args: {
          p_company: string
          p_email?: string
          p_full_name: string
          p_is_primary?: boolean
          p_job_title?: string
          p_phone?: string
        }
        Returns: string
      }
      create_deal: {
        Args: {
          p_company: string
          p_currency?: string
          p_expected_close_date?: string
          p_org: string
          p_title: string
          p_value_monthly_cents?: number
          p_value_once_off_cents?: number
        }
        Returns: string
      }
      create_invitation: {
        Args: {
          p_access?: Json
          p_client_role?: Database["public"]["Enums"]["client_role"]
          p_company_id?: string
          p_email: string
          p_job_title?: string
          p_kind: Database["public"]["Enums"]["invitation_kind"]
          p_org: string
          p_role?: Database["public"]["Enums"]["member_role"]
        }
        Returns: {
          invitation_id: string
          token: string
        }[]
      }
      create_lead_source: {
        Args: { p_name: string; p_org: string }
        Returns: string
      }
      create_lost_reason: {
        Args: { p_name: string; p_org: string }
        Returns: string
      }
      create_organization: {
        Args: { p_name: string; p_slug: string }
        Returns: string
      }
      create_pipeline_stage: {
        Args: { p_name: string; p_pipeline: string; p_probability?: number }
        Returns: string
      }
      create_role_preset: {
        Args: {
          p_access: Json
          p_name: string
          p_org: string
          p_role: Database["public"]["Enums"]["member_role"]
        }
        Returns: string
      }
      create_task: {
        Args: {
          p_assignee?: string
          p_company?: string
          p_deal?: string
          p_due_at?: string
          p_org: string
          p_title: string
        }
        Returns: string
      }
      crm_stats: { Args: { p_org: string }; Returns: Json }
      delete_company: { Args: { p_company: string }; Returns: undefined }
      delete_contact: { Args: { p_contact: string }; Returns: undefined }
      delete_deal: { Args: { p_deal: string }; Returns: undefined }
      delete_deal_item: { Args: { p_item: string }; Returns: undefined }
      delete_lead_source: { Args: { p_source: string }; Returns: undefined }
      delete_lost_reason: { Args: { p_reason: string }; Returns: undefined }
      delete_pipeline_stage: { Args: { p_stage: string }; Returns: undefined }
      delete_role_preset: { Args: { p_preset_id: string }; Returns: undefined }
      delete_task: { Args: { p_task: string }; Returns: undefined }
      get_company: { Args: { p_company: string }; Returns: Json }
      get_deal: { Args: { p_deal: string }; Returns: Json }
      get_default_pipeline: {
        Args: { p_org: string }
        Returns: {
          pipeline_id: string
          pipeline_name: string
          stages: Json
        }[]
      }
      get_invitation_details: { Args: { p_token: string }; Returns: Json }
      get_my_context: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_profile: { Args: Record<PropertyKey, never>; Returns: Json }
      get_org_name: { Args: { p_org: string }; Returns: string }
      get_task: { Args: { p_task: string }; Returns: Json }
      list_activities: {
        Args: {
          p_company?: string
          p_deal?: string
          p_limit?: number
          p_offset?: number
          p_org: string
          p_type?: Database["public"]["Enums"]["activity_type"]
          p_user?: string
        }
        Returns: {
          body: string
          company_id: string
          company_name: string
          contact_id: string
          contact_name: string
          deal_id: string
          deal_title: string
          id: string
          occurred_at: string
          type: Database["public"]["Enums"]["activity_type"]
          user_id: string
          user_name: string
        }[]
      }
      list_all_contacts: {
        Args: {
          p_company?: string
          p_dir?: string
          p_limit?: number
          p_offset?: number
          p_org: string
          p_primary_only?: boolean
          p_search?: string
          p_sort?: string
        }
        Returns: {
          company_id: string
          company_name: string
          created_at: string
          email: string
          full_name: string
          id: string
          is_primary: boolean
          job_title: string
          phone: string
          total_count: number
        }[]
      }
      list_companies: {
        Args: {
          p_dir?: string
          p_limit?: number
          p_offset?: number
          p_org: string
          p_owner?: string
          p_search?: string
          p_sort?: string
          p_source?: string
          p_stage?: Database["public"]["Enums"]["lifecycle_stage"]
        }
        Returns: {
          city: string
          created_at: string
          id: string
          industry: string
          lifecycle_stage: Database["public"]["Enums"]["lifecycle_stage"]
          name: string
          owner_name: string
          owner_user_id: string
          source_id: string
          source_name: string
          total_count: number
          updated_at: string
          website: string
        }[]
      }
      list_company_activities: {
        Args: { p_company: string }
        Returns: {
          body: string
          contact_id: string
          deal_id: string
          id: string
          occurred_at: string
          type: Database["public"]["Enums"]["activity_type"]
          user_id: string
          user_name: string
        }[]
      }
      list_company_deals: {
        Args: { p_company: string }
        Returns: {
          created_at: string
          currency: string
          expected_close_date: string
          id: string
          owner_name: string
          stage_name: string
          status: Database["public"]["Enums"]["deal_status"]
          title: string
          value_monthly_cents: number
          value_once_off_cents: number
        }[]
      }
      list_contacts: {
        Args: { p_company: string }
        Returns: {
          company_id: string
          created_at: string
          email: string
          full_name: string
          id: string
          is_primary: boolean
          job_title: string
          phone: string
        }[]
      }
      list_deal_items: {
        Args: { p_deal: string }
        Returns: {
          description: string
          id: string
          line_subtotal_cents: number
          qty: number
          sort_order: number
          unit_amount_cents: number
        }[]
      }
      list_deals: {
        Args: {
          p_dir?: string
          p_limit?: number
          p_offset?: number
          p_org: string
          p_owner?: string
          p_pipeline: string
          p_search?: string
          p_sort?: string
          p_status?: Database["public"]["Enums"]["deal_status"]
        }
        Returns: {
          company_id: string
          company_name: string
          created_at: string
          currency: string
          expected_close_date: string
          id: string
          owner_name: string
          owner_user_id: string
          stage_id: string
          stage_name: string
          status: Database["public"]["Enums"]["deal_status"]
          title: string
          total_count: number
          updated_at: string
          value_monthly_cents: number
          value_once_off_cents: number
        }[]
      }
      list_form_submissions: {
        Args: {
          p_form_key?: string
          p_limit?: number
          p_offset?: number
          p_org: string
          p_status?: string
        }
        Returns: {
          consent_snapshot: Json
          converted_company_id: string
          created_at: string
          form_key: string
          id: string
          payload: Json
          status: string
          total_count: number
        }[]
      }
      list_lead_sources: {
        Args: { p_org: string }
        Returns: {
          id: string
          name: string
        }[]
      }
      list_lost_reasons: {
        Args: { p_org: string }
        Returns: {
          id: string
          name: string
        }[]
      }
      list_my_tasks: {
        Args: { p_org: string }
        Returns: {
          assignee_id: string
          assignee_name: string
          company_id: string
          company_name: string
          completed_at: string
          created_at: string
          deal_id: string
          due_at: string
          id: string
          title: string
        }[]
      }
      list_org_companies: {
        Args: { p_org: string }
        Returns: {
          id: string
          name: string
        }[]
      }
      list_org_invitations: {
        Args: { p_org: string }
        Returns: {
          company_id: string
          company_name: string
          created_at: string
          email: string
          expires_at: string
          id: string
          kind: Database["public"]["Enums"]["invitation_kind"]
          role: Database["public"]["Enums"]["member_role"]
          status: Database["public"]["Enums"]["invitation_status"]
        }[]
      }
      list_org_members: {
        Args: { p_org: string }
        Returns: {
          access: Json
          created_at: string
          email: string
          full_name: string
          job_title: string
          membership_id: string
          role: Database["public"]["Enums"]["member_role"]
          status: Database["public"]["Enums"]["member_status"]
          user_id: string
        }[]
      }
      list_overdue_tasks: {
        Args: { p_org: string }
        Returns: {
          assignee_id: string
          assignee_name: string
          company_id: string
          company_name: string
          completed_at: string
          created_at: string
          deal_id: string
          due_at: string
          id: string
          title: string
        }[]
      }
      list_role_presets: {
        Args: { p_org: string }
        Returns: {
          access: Json
          created_at: string
          id: string
          name: string
          role: Database["public"]["Enums"]["member_role"]
        }[]
      }
      list_tasks: {
        Args: { p_org: string }
        Returns: {
          assignee_id: string
          assignee_name: string
          company_id: string
          company_name: string
          completed_at: string
          created_at: string
          deal_id: string
          due_at: string
          id: string
          title: string
        }[]
      }
      mark_password_changed: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      mark_submission_spam: {
        Args: { p_submission: string }
        Returns: undefined
      }
      move_deal: {
        Args: { p_deal: string; p_lost_reason?: string; p_stage: string }
        Returns: undefined
      }
      needs_password_change: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      reopen_task: { Args: { p_task: string }; Returns: undefined }
      reorder_pipeline_stages: {
        Args: { p_pipeline: string; p_stage_ids: string[] }
        Returns: undefined
      }
      revoke_invitation: {
        Args: { p_invitation_id: string }
        Returns: undefined
      }
      set_active_org: { Args: { p_org: string }; Returns: undefined }
      set_member_access: {
        Args: { p_access: Json; p_membership_id: string }
        Returns: undefined
      }
      set_member_role: {
        Args: {
          p_membership_id: string
          p_role: Database["public"]["Enums"]["member_role"]
        }
        Returns: undefined
      }
      set_member_status: {
        Args: {
          p_membership_id: string
          p_status: Database["public"]["Enums"]["member_status"]
        }
        Returns: undefined
      }
      update_company: {
        Args: {
          p_city?: string
          p_company: string
          p_industry?: string
          p_lifecycle?: Database["public"]["Enums"]["lifecycle_stage"]
          p_name: string
          p_notes?: string
          p_owner_user_id?: string
          p_source_id?: string
          p_website?: string
        }
        Returns: undefined
      }
      update_contact: {
        Args: {
          p_contact: string
          p_email?: string
          p_full_name: string
          p_is_primary?: boolean
          p_job_title?: string
          p_phone?: string
        }
        Returns: undefined
      }
      update_deal: {
        Args: {
          p_deal: string
          p_expected_close_date?: string
          p_owner_user_id?: string
          p_title: string
          p_value_monthly_cents?: number
          p_value_once_off_cents?: number
        }
        Returns: undefined
      }
      update_lead_source: {
        Args: { p_name: string; p_source: string }
        Returns: undefined
      }
      update_lost_reason: {
        Args: { p_name: string; p_reason: string }
        Returns: undefined
      }
      update_pipeline_stage: {
        Args: { p_name: string; p_probability: number; p_stage: string }
        Returns: undefined
      }
      update_role_preset: {
        Args: {
          p_access: Json
          p_name: string
          p_preset_id: string
          p_role: Database["public"]["Enums"]["member_role"]
        }
        Returns: undefined
      }
      update_task: {
        Args: {
          p_assignee?: string
          p_company?: string
          p_deal?: string
          p_due_at?: string
          p_task: string
          p_title: string
        }
        Returns: undefined
      }
    }
    Enums: {
      access_level: "none" | "view" | "edit" | "manage"
      activity_type:
        | "note"
        | "call"
        | "email"
        | "whatsapp"
        | "meeting"
        | "audit_sent"
      billing_period: "monthly" | "quarterly" | "annually"
      billing_type: "once_off" | "recurring"
      client_role: "client_admin" | "client_user"
      consent_purpose: "marketing" | "service"
      consent_status: "granted" | "withdrawn"
      content_status: "draft" | "published" | "archived"
      deal_status: "open" | "won" | "lost"
      file_visibility: "public" | "client" | "internal"
      invitation_kind: "staff" | "client"
      invitation_status: "pending" | "accepted" | "revoked" | "expired"
      invoice_status:
        | "draft"
        | "sent"
        | "partially_paid"
        | "paid"
        | "overdue"
        | "void"
      lifecycle_stage: "lead" | "prospect" | "client" | "churned" | "lost"
      member_role: "owner" | "admin" | "staff"
      member_status: "active" | "disabled"
      milestone_stage: "discovery" | "design" | "build" | "review" | "live"
      payment_status:
        | "pending"
        | "success"
        | "failed"
        | "abandoned"
        | "reversed"
        | "review"
      project_status:
        | "planning"
        | "active"
        | "on_hold"
        | "review"
        | "live"
        | "completed"
        | "cancelled"
      request_priority: "low" | "normal" | "high" | "urgent"
      request_status:
        | "open"
        | "in_progress"
        | "waiting_client"
        | "done"
        | "cancelled"
      request_type: "change" | "issue" | "quote" | "question"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      access_level: ["none", "view", "edit", "manage"],
      activity_type: [
        "note",
        "call",
        "email",
        "whatsapp",
        "meeting",
        "audit_sent",
      ],
      billing_period: ["monthly", "quarterly", "annually"],
      billing_type: ["once_off", "recurring"],
      client_role: ["client_admin", "client_user"],
      consent_purpose: ["marketing", "service"],
      consent_status: ["granted", "withdrawn"],
      content_status: ["draft", "published", "archived"],
      deal_status: ["open", "won", "lost"],
      file_visibility: ["public", "client", "internal"],
      invitation_kind: ["staff", "client"],
      invitation_status: ["pending", "accepted", "revoked", "expired"],
      invoice_status: [
        "draft",
        "sent",
        "partially_paid",
        "paid",
        "overdue",
        "void",
      ],
      lifecycle_stage: ["lead", "prospect", "client", "churned", "lost"],
      member_role: ["owner", "admin", "staff"],
      member_status: ["active", "disabled"],
      milestone_stage: ["discovery", "design", "build", "review", "live"],
      payment_status: [
        "pending",
        "success",
        "failed",
        "abandoned",
        "reversed",
        "review",
      ],
      project_status: [
        "planning",
        "active",
        "on_hold",
        "review",
        "live",
        "completed",
        "cancelled",
      ],
      request_priority: ["low", "normal", "high", "urgent"],
      request_status: [
        "open",
        "in_progress",
        "waiting_client",
        "done",
        "cancelled",
      ],
      request_type: ["change", "issue", "quote", "question"],
    },
  },
} as const
