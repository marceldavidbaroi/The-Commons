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
    PostgrestVersion: "14.17"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      allowed_members: {
        Row: {
          added_by: number | null
          created_at: string
          email: string
          id: number
          notes: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          added_by?: number | null
          created_at?: string
          email: string
          id?: number
          notes?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          added_by?: number | null
          created_at?: string
          email?: string
          id?: number
          notes?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "allowed_members_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_repairs: {
        Row: {
          asset_id: string
          cost: number
          created_at: string
          description: string | null
          id: string
          repair_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          asset_id: string
          cost: number
          created_at?: string
          description?: string | null
          id?: string
          repair_date?: string
          user_id?: string
        }
        Update: {
          asset_id?: string
          cost?: number
          created_at?: string
          description?: string | null
          id?: string
          repair_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_repairs_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
        ]
      }
      assets: {
        Row: {
          category: string
          created_at: string
          id: string
          name: string
          notes: string | null
          purchase_date: string
          purchase_price: number
          repair_cost: number
          resale_amount: number
          retired_date: string | null
          status: Database["public"]["Enums"]["asset_status"]
          target_days: number
          updated_at: string
          user_id: string
          warranty_months: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          purchase_date: string
          purchase_price: number
          repair_cost?: number
          resale_amount?: number
          retired_date?: string | null
          status?: Database["public"]["Enums"]["asset_status"]
          target_days?: number
          updated_at?: string
          user_id?: string
          warranty_months?: number
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          purchase_date?: string
          purchase_price?: number
          repair_cost?: number
          resale_amount?: number
          retired_date?: string | null
          status?: Database["public"]["Enums"]["asset_status"]
          target_days?: number
          updated_at?: string
          user_id?: string
          warranty_months?: number
        }
        Relationships: []
      }
      card_review_logs: {
        Row: {
          card_id: number
          id: number
          new_ease_factor: number
          new_interval_days: number
          previous_ease_factor: number
          previous_interval_days: number
          previous_state: number
          rating: number
          reviewed_at: string
          time_taken_ms: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          card_id: number
          id?: number
          new_ease_factor: number
          new_interval_days: number
          previous_ease_factor: number
          previous_interval_days: number
          previous_state: number
          rating: number
          reviewed_at?: string
          time_taken_ms?: number | null
          user_id?: string | null
        }
        Update: {
          card_id?: number
          id?: number
          new_ease_factor?: number
          new_interval_days?: number
          previous_ease_factor?: number
          previous_interval_days?: number
          previous_state?: number
          rating?: number
          reviewed_at?: string
          time_taken_ms?: number | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "card_review_logs_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "cards"
            referencedColumns: ["id"]
          },
        ]
      }
      card_types: {
        Row: {
          created_at: string
          fields_schema: NonNullable<Json>
          has_reverse: boolean
          id: number
          is_default: boolean
          name: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fields_schema?: NonNullable<Json>
          has_reverse?: boolean
          id?: number
          is_default?: boolean
          name: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          fields_schema?: NonNullable<Json>
          has_reverse?: boolean
          id?: number
          is_default?: boolean
          name?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      cards: {
        Row: {
          card_type: number
          created_at: string
          deck_id: number
          due_date: string
          ease_factor: number
          id: number
          interval_days: number
          lapses: number
          note_id: number
          queue_state: number
          reps: number
          step_index: number
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          card_type?: number
          created_at?: string
          deck_id: number
          due_date?: string
          ease_factor?: number
          id?: number
          interval_days?: number
          lapses?: number
          note_id: number
          queue_state?: number
          reps?: number
          step_index?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          card_type?: number
          created_at?: string
          deck_id?: number
          due_date?: string
          ease_factor?: number
          id?: number
          interval_days?: number
          lapses?: number
          note_id?: number
          queue_state?: number
          reps?: number
          step_index?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cards_deck_id_fkey"
            columns: ["deck_id"]
            isOneToOne: false
            referencedRelation: "deck_statistics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cards_deck_id_fkey"
            columns: ["deck_id"]
            isOneToOne: false
            referencedRelation: "decks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cards_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: false
            referencedRelation: "flashcard_notes"
            referencedColumns: ["id"]
          },
        ]
      }
      decks: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          description: string | null
          id: number
          name: string
          parent_id: number | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          description?: string | null
          id?: number
          name: string
          parent_id?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          description?: string | null
          id?: number
          name?: string
          parent_id?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "decks_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "deck_statistics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "decks_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "decks"
            referencedColumns: ["id"]
          },
        ]
      }
      definition_of_done_items: {
        Row: {
          completed_at: string | null
          completed_by: string | null
          criterion: string
          goal_id: number
          id: number
          is_done: boolean
          milestone_id: number | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          completed_by?: string | null
          criterion: string
          goal_id: number
          id?: never
          is_done?: boolean
          milestone_id?: number | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          completed_by?: string | null
          criterion?: string
          goal_id?: number
          id?: never
          is_done?: boolean
          milestone_id?: number | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "definition_of_done_items_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goal_summaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "definition_of_done_items_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "definition_of_done_items_milestone_id_fkey"
            columns: ["milestone_id"]
            isOneToOne: false
            referencedRelation: "milestones"
            referencedColumns: ["id"]
          },
        ]
      }
      er_diagrams: {
        Row: {
          created_at: string
          id: string
          name: string
          source_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          source_type?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          source_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      er_groups: {
        Row: {
          color: string
          created_at: string
          diagram_id: string
          id: string
          name: string
          parent_id: string | null
          position: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          diagram_id: string
          id?: string
          name: string
          parent_id?: string | null
          position?: NonNullable<Json>
          user_id?: string
        }
        Update: {
          color?: string
          created_at?: string
          diagram_id?: string
          id?: string
          name?: string
          parent_id?: string | null
          position?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "er_groups_diagram_id_fkey"
            columns: ["diagram_id"]
            isOneToOne: false
            referencedRelation: "er_diagrams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "er_groups_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "er_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      er_notes: {
        Row: {
          content: string
          created_at: string
          diagram_id: string
          id: string
          position: Json | null
          target_id: string
          target_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          diagram_id: string
          id?: string
          position?: Json | null
          target_id: string
          target_type: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          content?: string
          created_at?: string
          diagram_id?: string
          id?: string
          position?: Json | null
          target_id?: string
          target_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "er_notes_diagram_id_fkey"
            columns: ["diagram_id"]
            isOneToOne: false
            referencedRelation: "er_diagrams"
            referencedColumns: ["id"]
          },
        ]
      }
      er_table_groups: {
        Row: {
          created_at: string
          diagram_id: string
          group_id: string
          position: Json | null
          table_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          diagram_id: string
          group_id: string
          position?: Json | null
          table_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          diagram_id?: string
          group_id?: string
          position?: Json | null
          table_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "er_table_groups_diagram_id_fkey"
            columns: ["diagram_id"]
            isOneToOne: false
            referencedRelation: "er_diagrams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "er_table_groups_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "er_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "er_table_groups_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "er_tables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "er_table_groups_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "er_ungrouped_tables"
            referencedColumns: ["id"]
          },
        ]
      }
      er_tables: {
        Row: {
          columns: NonNullable<Json>
          created_at: string
          diagram_id: string
          group_id: string | null
          id: string
          name: string
          position: NonNullable<Json>
          relations: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          columns?: NonNullable<Json>
          created_at?: string
          diagram_id: string
          group_id?: string | null
          id?: string
          name: string
          position?: NonNullable<Json>
          relations?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Update: {
          columns?: NonNullable<Json>
          created_at?: string
          diagram_id?: string
          group_id?: string | null
          id?: string
          name?: string
          position?: NonNullable<Json>
          relations?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "er_tables_diagram_id_fkey"
            columns: ["diagram_id"]
            isOneToOne: false
            referencedRelation: "er_diagrams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "er_tables_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "er_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      flashcard_notes: {
        Row: {
          card_type_id: number
          checksum: string | null
          created_at: string
          fields: NonNullable<Json>
          id: number
          tags: string[]
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          card_type_id: number
          checksum?: string | null
          created_at?: string
          fields?: NonNullable<Json>
          id?: number
          tags?: string[]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          card_type_id?: number
          checksum?: string | null
          created_at?: string
          fields?: NonNullable<Json>
          id?: number
          tags?: string[]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "flashcard_notes_card_type_id_fkey"
            columns: ["card_type_id"]
            isOneToOne: false
            referencedRelation: "card_types"
            referencedColumns: ["id"]
          },
        ]
      }
      folders: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: string
          name: string
          parent_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          name: string
          parent_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          name?: string
          parent_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "folders_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "folders"
            referencedColumns: ["id"]
          },
        ]
      }
      goal_api_tokens: {
        Row: {
          created_at: string
          expires_at: string | null
          goal_id: number
          id: number
          label: string
          last_used_at: string | null
          project_key: string | null
          revoked_at: string | null
          scope: string
          token_hash: string
          token_prefix: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          goal_id: number
          id?: never
          label?: string
          last_used_at?: string | null
          project_key?: string | null
          revoked_at?: string | null
          scope?: string
          token_hash: string
          token_prefix: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          goal_id?: number
          id?: never
          label?: string
          last_used_at?: string | null
          project_key?: string | null
          revoked_at?: string | null
          scope?: string
          token_hash?: string
          token_prefix?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_api_tokens_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goal_summaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goal_api_tokens_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      goal_modules: {
        Row: {
          description: string | null
          id: number
          milestone_id: number
          sort_order: number
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: never
          milestone_id: number
          sort_order?: number
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          description?: string | null
          id?: never
          milestone_id?: number
          sort_order?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_modules_milestone_id_fkey"
            columns: ["milestone_id"]
            isOneToOne: false
            referencedRelation: "milestones"
            referencedColumns: ["id"]
          },
        ]
      }
      goal_tasks: {
        Row: {
          acceptance_note: string | null
          actual_minutes: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          due_date: string | null
          estimated_minutes: number
          external_ref: string | null
          id: number
          module_id: number
          priority: string
          resolution_note: string | null
          sort_order: number
          source: string
          status: string
          tag: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acceptance_note?: string | null
          actual_minutes?: number | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          estimated_minutes?: number
          external_ref?: string | null
          id?: never
          module_id: number
          priority?: string
          resolution_note?: string | null
          sort_order?: number
          source?: string
          status?: string
          tag?: string
          title: string
          updated_at?: string
        }
        Update: {
          acceptance_note?: string | null
          actual_minutes?: number | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          estimated_minutes?: number
          external_ref?: string | null
          id?: never
          module_id?: number
          priority?: string
          resolution_note?: string | null
          sort_order?: number
          source?: string
          status?: string
          tag?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_tasks_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "goal_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          created_at: string
          final_outcome: string | null
          id: number
          north_star: string | null
          project_key: string | null
          start_date: string | null
          status: string
          target_end_date: string | null
          title: string
          updated_at: string
          user_id: string
          weekly_hours_budget: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          final_outcome?: string | null
          id?: never
          north_star?: string | null
          project_key?: string | null
          start_date?: string | null
          status?: string
          target_end_date?: string | null
          title: string
          updated_at?: string
          user_id: string
          weekly_hours_budget?: number | null
        }
        Update: {
          created_at?: string
          final_outcome?: string | null
          id?: never
          north_star?: string | null
          project_key?: string | null
          start_date?: string | null
          status?: string
          target_end_date?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          weekly_hours_budget?: number | null
        }
        Relationships: []
      }
      lists: {
        Row: {
          active_tasks_count: number
          created_at: string
          deleted_at: string | null
          id: number
          live_tasks_count: number
          name: string
          owner_id: string
          parent_list_id: number | null
          sort_mode: Database["public"]["Enums"]["task_sort_mode"]
          trash_reason: Database["public"]["Enums"]["list_trash_reason"] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_tasks_count?: number
          created_at?: string
          deleted_at?: string | null
          id?: number
          live_tasks_count?: number
          name: string
          owner_id?: string
          parent_list_id?: number | null
          sort_mode?: Database["public"]["Enums"]["task_sort_mode"]
          trash_reason?: Database["public"]["Enums"]["list_trash_reason"] | null
          updated_at?: string
        }
        Update: {
          active_tasks_count?: number
          created_at?: string
          deleted_at?: string | null
          id?: number
          live_tasks_count?: number
          name?: string
          owner_id?: string
          parent_list_id?: number | null
          sort_mode?: Database["public"]["Enums"]["task_sort_mode"]
          trash_reason?: Database["public"]["Enums"]["list_trash_reason"] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lists_parent_list_id_fkey"
            columns: ["parent_list_id"]
            isOneToOne: false
            referencedRelation: "lists"
            referencedColumns: ["id"]
          },
        ]
      }
      locations: {
        Row: {
          created_at: string
          description: string | null
          id: number
          name: string
          parent_id: number | null
          updated_at: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: number
          name: string
          parent_id?: number | null
          updated_at?: string
          user_id: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: number
          name?: string
          parent_id?: number | null
          updated_at?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "locations_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "locations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      milestones: {
        Row: {
          due_date: string | null
          goal_id: number
          id: number
          passed_at: string | null
          retrospective_note: string | null
          sort_order: number
          start_date: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          due_date?: string | null
          goal_id: number
          id?: never
          passed_at?: string | null
          retrospective_note?: string | null
          sort_order?: number
          start_date?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          due_date?: string | null
          goal_id?: number
          id?: never
          passed_at?: string | null
          retrospective_note?: string | null
          sort_order?: number
          start_date?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "milestones_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goal_summaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "milestones_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      movies: {
        Row: {
          created_at: string
          genres: string[]
          id: string
          imdb_id: string | null
          imdb_url: string | null
          letterboxd_url: string | null
          media_type: string
          metadata_synced_at: string | null
          notes: string | null
          origin_countries: string[]
          original_language: string | null
          poster_path: string | null
          rating: number | null
          recommend_to: Database["public"]["Enums"]["recommend_audience"][]
          release_year: number | null
          rewatch_count: number
          series_progress: Json | null
          status: Database["public"]["Enums"]["movie_status"]
          tags: string[]
          title: string
          tmdb_id: number | null
          trailer_youtube_key: string | null
          updated_at: string
          user_id: string
          watched_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          genres?: string[]
          id?: string
          imdb_id?: string | null
          imdb_url?: string | null
          letterboxd_url?: string | null
          media_type?: string
          metadata_synced_at?: string | null
          notes?: string | null
          origin_countries?: string[]
          original_language?: string | null
          poster_path?: string | null
          rating?: number | null
          recommend_to?: Database["public"]["Enums"]["recommend_audience"][]
          release_year?: number | null
          rewatch_count?: number
          series_progress?: Json | null
          status?: Database["public"]["Enums"]["movie_status"]
          tags?: string[]
          title: string
          tmdb_id?: number | null
          trailer_youtube_key?: string | null
          updated_at?: string
          user_id?: string
          watched_at?: string | null
        }
        Update: {
          created_at?: string
          genres?: string[]
          id?: string
          imdb_id?: string | null
          imdb_url?: string | null
          letterboxd_url?: string | null
          media_type?: string
          metadata_synced_at?: string | null
          notes?: string | null
          origin_countries?: string[]
          original_language?: string | null
          poster_path?: string | null
          rating?: number | null
          recommend_to?: Database["public"]["Enums"]["recommend_audience"][]
          release_year?: number | null
          rewatch_count?: number
          series_progress?: Json | null
          status?: Database["public"]["Enums"]["movie_status"]
          tags?: string[]
          title?: string
          tmdb_id?: number | null
          trailer_youtube_key?: string | null
          updated_at?: string
          user_id?: string
          watched_at?: string | null
        }
        Relationships: []
      }
      note_connections: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: string
          source_note_id: string
          target_note_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          source_note_id: string
          target_note_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          source_note_id?: string
          target_note_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_connections_source_note_id_fkey"
            columns: ["source_note_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "note_connections_target_note_id_fkey"
            columns: ["target_note_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          },
        ]
      }
      notes: {
        Row: {
          content: string
          created_at: string
          deleted_at: string | null
          folder_id: string | null
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          deleted_at?: string | null
          folder_id?: string | null
          id?: string
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          content?: string
          created_at?: string
          deleted_at?: string | null
          folder_id?: string | null
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "folders"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          auth_user_id: string | null
          avatar_url: string | null
          bio: string | null
          created_at: string
          display_settings: NonNullable<Json>
          email: string
          email_preferences: NonNullable<Json>
          full_name: string | null
          id: number
          metadata: NonNullable<Json>
          music_play_mode: string
          role: string
          sort_preferences: NonNullable<Json>
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          auth_user_id?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_settings?: NonNullable<Json>
          email: string
          email_preferences?: NonNullable<Json>
          full_name?: string | null
          id?: number
          metadata?: NonNullable<Json>
          music_play_mode?: string
          role?: string
          sort_preferences?: NonNullable<Json>
          updated_at?: string
          username?: string | null
        }
        Update: {
          auth_user_id?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_settings?: NonNullable<Json>
          email?: string
          email_preferences?: NonNullable<Json>
          full_name?: string | null
          id?: number
          metadata?: NonNullable<Json>
          music_play_mode?: string
          role?: string
          sort_preferences?: NonNullable<Json>
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      quick_note_settings: {
        Row: {
          passcode_hash: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          passcode_hash: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          passcode_hash?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      quick_notes: {
        Row: {
          content: string
          created_at: string
          deleted_at: string | null
          id: number
          is_locked: boolean
          is_pinned: boolean
          preview: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          deleted_at?: string | null
          id?: never
          is_locked?: boolean
          is_pinned?: boolean
          preview?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          content?: string
          created_at?: string
          deleted_at?: string | null
          id?: never
          is_locked?: boolean
          is_pinned?: boolean
          preview?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      songs: {
        Row: {
          artist: string | null
          created_at: string
          energy: number
          genre: string[]
          id: number
          is_active: boolean
          language: string[]
          last_played: string | null
          needs_attention: boolean
          play_count: number
          rating: number
          title: string
          user_id: string
          version: string[]
          vibe: string[]
          youtube_id: string
        }
        ComputedFields: never
        Insert: {
          artist?: string | null
          created_at?: string
          energy?: number
          genre?: string[]
          id?: never
          is_active?: boolean
          language?: string[]
          last_played?: string | null
          needs_attention?: boolean
          play_count?: number
          rating?: number
          title: string
          user_id?: string
          version?: string[]
          vibe?: string[]
          youtube_id: string
        }
        Update: {
          artist?: string | null
          created_at?: string
          energy?: number
          genre?: string[]
          id?: never
          is_active?: boolean
          language?: string[]
          last_played?: string | null
          needs_attention?: boolean
          play_count?: number
          rating?: number
          title?: string
          user_id?: string
          version?: string[]
          vibe?: string[]
          youtube_id?: string
        }
        Relationships: []
      }
      tag_categories: {
        Row: {
          color: string
          created_at: string
          display_order: number
          feature: string
          group_id: number | null
          id: number
          is_system: boolean
          name: string
          schema_blueprint: NonNullable<Json>
          slug: string
          updated_at: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          display_order?: number
          feature?: string
          group_id?: number | null
          id?: number
          is_system?: boolean
          name: string
          schema_blueprint?: NonNullable<Json>
          slug: string
          updated_at?: string
          user_id: number
        }
        Update: {
          color?: string
          created_at?: string
          display_order?: number
          feature?: string
          group_id?: number | null
          id?: number
          is_system?: boolean
          name?: string
          schema_blueprint?: NonNullable<Json>
          slug?: string
          updated_at?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "tag_categories_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "tag_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tag_categories_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tag_groups: {
        Row: {
          color: string
          created_at: string
          display_order: number
          feature: string
          icon: string
          id: number
          is_system: boolean
          name: string
          schema_blueprint: NonNullable<Json>
          slug: string
          updated_at: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          display_order?: number
          feature?: string
          icon?: string
          id?: number
          is_system?: boolean
          name: string
          schema_blueprint?: NonNullable<Json>
          slug: string
          updated_at?: string
          user_id: number
        }
        Update: {
          color?: string
          created_at?: string
          display_order?: number
          feature?: string
          icon?: string
          id?: number
          is_system?: boolean
          name?: string
          schema_blueprint?: NonNullable<Json>
          slug?: string
          updated_at?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "tag_groups_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tags: {
        Row: {
          category_id: number
          color: string | null
          created_at: string
          id: number
          is_system: boolean
          name: string
          slug: string
          updated_at: string
          user_id: number
        }
        ComputedFields: never
        Insert: {
          category_id: number
          color?: string | null
          created_at?: string
          id?: number
          is_system?: boolean
          name: string
          slug: string
          updated_at?: string
          user_id: number
        }
        Update: {
          category_id?: number
          color?: string | null
          created_at?: string
          id?: number
          is_system?: boolean
          name?: string
          slug?: string
          updated_at?: string
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "tags_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "tag_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tags_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      task_links: {
        Row: {
          created_at: string
          source_task_id: number
          target_task_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          source_task_id: number
          target_task_id: number
        }
        Update: {
          created_at?: string
          source_task_id?: number
          target_task_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "task_links_source_task_id_fkey"
            columns: ["source_task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_links_target_task_id_fkey"
            columns: ["target_task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          created_at: string
          deleted_at: string | null
          description_html: string
          due_date: string | null
          id: number
          list_id: number
          position: number
          priority: Database["public"]["Enums"]["task_priority"]
          status: Database["public"]["Enums"]["task_status"]
          title: string
          trash_reason: Database["public"]["Enums"]["task_trash_reason"] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          description_html?: string
          due_date?: string | null
          id?: number
          list_id: number
          position?: number
          priority?: Database["public"]["Enums"]["task_priority"]
          status?: Database["public"]["Enums"]["task_status"]
          title: string
          trash_reason?: Database["public"]["Enums"]["task_trash_reason"] | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          description_html?: string
          due_date?: string | null
          id?: number
          list_id?: number
          position?: number
          priority?: Database["public"]["Enums"]["task_priority"]
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
          trash_reason?: Database["public"]["Enums"]["task_trash_reason"] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "lists"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      deck_statistics: {
        Row: {
          config: Json | null
          created_at: string | null
          description: string | null
          due_cards: number | null
          id: number | null
          name: string | null
          new_cards: number | null
          parent_id: number | null
          total_cards: number | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "decks_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "deck_statistics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "decks_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "decks"
            referencedColumns: ["id"]
          },
        ]
      }
      er_group_table_counts: {
        Row: {
          diagram_id: string | null
          group_id: string | null
          table_count: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      er_ungrouped_tables: {
        Row: {
          columns: Json | null
          created_at: string | null
          diagram_id: string | null
          group_id: string | null
          id: string | null
          name: string | null
          position: Json | null
          relations: Json | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          columns?: Json | null
          created_at?: string | null
          diagram_id?: string | null
          group_id?: string | null
          id?: string | null
          name?: string | null
          position?: Json | null
          relations?: Json | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          columns?: Json | null
          created_at?: string | null
          diagram_id?: string | null
          group_id?: string | null
          id?: string | null
          name?: string | null
          position?: Json | null
          relations?: Json | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "er_tables_diagram_id_fkey"
            columns: ["diagram_id"]
            isOneToOne: false
            referencedRelation: "er_diagrams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "er_tables_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "er_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      goal_summaries: {
        Row: {
          created_at: string | null
          id: number | null
          north_star: string | null
          passed_milestones: number | null
          project_key: string | null
          start_date: string | null
          status: string | null
          target_end_date: string | null
          title: string | null
          total_milestones: number | null
          updated_at: string | null
          user_id: string | null
          weekly_hours_budget: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      goal_tasks_with_context: {
        Row: {
          acceptance_note: string | null
          actual_minutes: number | null
          completed_at: string | null
          created_at: string | null
          description: string | null
          due_date: string | null
          estimated_minutes: number | null
          external_ref: string | null
          goal_id: number | null
          goal_project_key: string | null
          goal_status: string | null
          goal_title: string | null
          id: number | null
          milestone_id: number | null
          milestone_status: string | null
          milestone_title: string | null
          module_id: number | null
          module_status: string | null
          module_title: string | null
          priority: string | null
          resolution_note: string | null
          sort_order: number | null
          source: string | null
          status: string | null
          tag: string | null
          title: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "goal_modules_milestone_id_fkey"
            columns: ["milestone_id"]
            isOneToOne: false
            referencedRelation: "milestones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goal_tasks_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "goal_modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "milestones_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goal_summaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "milestones_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      bulk_create_flashcard_notes: {
        Args: {
          p_card_type_id: number
          p_deck_id: number
          p_default_tags?: string[]
          p_items: Json
        }
        Returns: number
      }
      create_diary_entry:
        | {
            Args: {
              p_description?: string
              p_diary_id: number
              p_end_time?: string
              p_energy_level?: number
              p_gratitude?: string[]
              p_is_hearted?: boolean
              p_mood?: string
              p_start_time?: string
              p_tags?: string[]
              p_title?: string
              p_weather?: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_description?: string
              p_diary_id: string
              p_end_time?: string
              p_energy_level?: number
              p_gratitude?: string[]
              p_is_hearted?: boolean
              p_mood?: string
              p_start_time?: string
              p_tags?: string[]
              p_title?: string
              p_weather?: string
            }
            Returns: Json
          }
      create_flashcard_note_with_cards: {
        Args: {
          p_card_type_id: number
          p_deck_id: number
          p_fields: Json
          p_tags?: string[]
        }
        Returns: number
      }
      delete_folder: {
        Args: { cascade_children: boolean; target_folder_id: string }
        Returns: undefined
      }
      get_asset_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          active_count: number
          total_count: number
          total_purchase: number
          total_repair: number
          total_resale: number
        }[]
      }
      get_citizen_passport_metrics: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_diary_stats:
        | {
            Args: { p_diary_id?: number }
            Returns: {
              error: true
            } & "Could not choose the best candidate function between: public.get_diary_stats(p_diary_id => int8), public.get_diary_stats(p_diary_id => uuid). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
          }
        | {
            Args: { p_diary_id?: string }
            Returns: {
              error: true
            } & "Could not choose the best candidate function between: public.get_diary_stats(p_diary_id => int8), public.get_diary_stats(p_diary_id => uuid). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
          }
      get_er_diagram_overview: { Args: { p_diagram_id: string }; Returns: Json }
      get_er_group_bundle: {
        Args: { p_diagram_id: string; p_group_id?: string }
        Returns: Json
      }
      get_er_table_neighbors: {
        Args: { p_diagram_id: string; p_table_id: string }
        Returns: Json
      }
      get_movie_facets: { Args: Record<PropertyKey, never>; Returns: Json }
      get_music_filter_options: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_public_schema_metadata: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_shuffled_queue: {
        Args: {
          p_exclude_hours?: number
          p_genre?: string[]
          p_language?: string[]
          p_limit?: number
          p_max_energy?: number
          p_min_energy?: number
          p_min_rating?: number
          p_version?: string[]
          p_vibe?: string[]
        }
        Returns: {
          artist: string
          energy: number
          genre: string[]
          id: number
          language: string[]
          play_count: number
          rating: number
          title: string
          version: string[]
          vibe: string[]
          youtube_id: string
        }[]
      }
      get_study_queue: {
        Args: { p_deck_id: number; p_limit?: number; p_new_limit?: number }
        Returns: {
          card_id: number
          card_type: number
          card_type_name: string
          card_type_schema: Json
          deck_id: number
          due_date: string
          ease_factor: number
          has_reverse: boolean
          interval_days: number
          lapses: number
          note_fields: Json
          note_id: number
          note_tags: string[]
          queue_state: number
          reps: number
          step_index: number
        }[]
      }
      provision_feature_tag_categories: {
        Args: { p_feature: string }
        Returns: Json
      }
      provision_goal_api_token: {
        Args: { p_goal_id: number; p_label?: string; p_scope?: string }
        Returns: {
          created_at: string
          id: number
          label: string
          scope: string
          token: string
          token_prefix: string
        }[]
      }
      record_song_play: { Args: { p_song_id: number }; Returns: undefined }
      reorder_diaries:
        | {
            Args: { p_diary_ids: number[] }
            Returns: {
              error: true
            } & "Could not choose the best candidate function between: public.reorder_diaries(p_diary_ids => _int8), public.reorder_diaries(p_diary_ids => _uuid). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
          }
        | {
            Args: { p_diary_ids: string[] }
            Returns: {
              error: true
            } & "Could not choose the best candidate function between: public.reorder_diaries(p_diary_ids => _int8), public.reorder_diaries(p_diary_ids => _uuid). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
          }
      restore_folder: { Args: { target_folder_id: string }; Returns: undefined }
      restore_note: { Args: { target_note_id: string }; Returns: undefined }
      revoke_goal_api_token: {
        Args: { p_token_id: number }
        Returns: undefined
      }
      seed_default_tags_for_user: {
        Args: { p_user_id: number }
        Returns: undefined
      }
      seed_system_taxonomies_for_user: {
        Args: { p_user_id: number }
        Returns: undefined
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      slugify_text: { Args: { v: string }; Returns: string }
      submit_card_review: {
        Args: { p_card_id: number; p_rating: number; p_time_taken_ms?: number }
        Returns: Json
      }
      update_citizen_passport: {
        Args: {
          p_avatar_url?: string
          p_bio?: string
          p_full_name?: string
          p_metadata?: Json
          p_username?: string
        }
        Returns: Json
      }
      update_sort_preferences: {
        Args: {
          p_filter_favorites_first?: boolean
          p_sort_by: string
          p_sort_order?: string
        }
        Returns: Json
      }
    }
    Enums: {
      asset_status: "active" | "broken" | "sold" | "lost" | "gifted" | "retired"
      list_trash_reason: "list_deleted"
      movie_status: "watchlist" | "watched" | "dropped"
      recommend_audience:
        | "anyone"
        | "partner"
        | "friends"
        | "family"
        | "cinephiles"
        | "solo_rewatch"
      task_priority: "urgent" | "high" | "medium" | "low" | "none"
      task_sort_mode: "created" | "priority" | "manual" | "due_date"
      task_status: "todo" | "in_progress" | "done" | "cancelled"
      task_trash_reason: "individual" | "bulk" | "list_deleted"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      asset_status: ["active", "broken", "sold", "lost", "gifted", "retired"],
      list_trash_reason: ["list_deleted"],
      movie_status: ["watchlist", "watched", "dropped"],
      recommend_audience: [
        "anyone",
        "partner",
        "friends",
        "family",
        "cinephiles",
        "solo_rewatch",
      ],
      task_priority: ["urgent", "high", "medium", "low", "none"],
      task_sort_mode: ["created", "priority", "manual", "due_date"],
      task_status: ["todo", "in_progress", "done", "cancelled"],
      task_trash_reason: ["individual", "bulk", "list_deleted"],
    },
  },
} as const
