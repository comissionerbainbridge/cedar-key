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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      captain_follows: {
        Row: {
          captain_user_id: string
          created_at: string
          follower_user_id: string
          id: string
        }
        Insert: {
          captain_user_id: string
          created_at?: string
          follower_user_id: string
          id?: string
        }
        Update: {
          captain_user_id?: string
          created_at?: string
          follower_user_id?: string
          id?: string
        }
        Relationships: []
      }
      captain_logs: {
        Row: {
          ai_summary: string | null
          created_at: string
          id: string
          text_notes: string | null
          trip_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_summary?: string | null
          created_at?: string
          id?: string
          text_notes?: string | null
          trip_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_summary?: string | null
          created_at?: string
          id?: string
          text_notes?: string | null
          trip_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "captain_logs_trip_id_user_id_fkey"
            columns: ["trip_id", "user_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      catch_entries: {
        Row: {
          bait_used: string | null
          created_at: string
          customer_id: string | null
          estimated_length_inches: number | null
          estimated_weight: number | null
          gear_or_technique: string | null
          gear_used: string | null
          generalized_region: string | null
          gps_latitude: number | null
          gps_longitude: number | null
          id: string
          keep_release_status: Database["public"]["Enums"]["keep_release_status"]
          location_privacy_mode: Database["public"]["Enums"]["location_privacy_mode"]
          lure_used: string | null
          method: string | null
          notes: string | null
          photo_ids: string[]
          quantity: number
          species: string
          trip_id: string
          updated_at: string
          user_id: string
          verification_status: Database["public"]["Enums"]["catch_verification_status"]
        }
        Insert: {
          bait_used?: string | null
          created_at?: string
          customer_id?: string | null
          estimated_length_inches?: number | null
          estimated_weight?: number | null
          gear_or_technique?: string | null
          gear_used?: string | null
          generalized_region?: string | null
          gps_latitude?: number | null
          gps_longitude?: number | null
          id?: string
          keep_release_status?: Database["public"]["Enums"]["keep_release_status"]
          location_privacy_mode?: Database["public"]["Enums"]["location_privacy_mode"]
          lure_used?: string | null
          method?: string | null
          notes?: string | null
          photo_ids?: string[]
          quantity: number
          species: string
          trip_id: string
          updated_at?: string
          user_id: string
          verification_status?: Database["public"]["Enums"]["catch_verification_status"]
        }
        Update: {
          bait_used?: string | null
          created_at?: string
          customer_id?: string | null
          estimated_length_inches?: number | null
          estimated_weight?: number | null
          gear_or_technique?: string | null
          gear_used?: string | null
          generalized_region?: string | null
          gps_latitude?: number | null
          gps_longitude?: number | null
          id?: string
          keep_release_status?: Database["public"]["Enums"]["keep_release_status"]
          location_privacy_mode?: Database["public"]["Enums"]["location_privacy_mode"]
          lure_used?: string | null
          method?: string | null
          notes?: string | null
          photo_ids?: string[]
          quantity?: number
          species?: string
          trip_id?: string
          updated_at?: string
          user_id?: string
          verification_status?: Database["public"]["Enums"]["catch_verification_status"]
        }
        Relationships: [
          {
            foreignKeyName: "catch_entries_customer_owner_fk"
            columns: ["customer_id", "user_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "catch_entries_trip_id_user_id_fkey"
            columns: ["trip_id", "user_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      customers: {
        Row: {
          created_at: string
          display_name: string
          email: string | null
          id: string
          notes: string | null
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name: string
          email?: string | null
          id?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          email?: string | null
          id?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      field_test_episodes: {
        Row: {
          affiliate_links: Json
          blog_post_id: string | null
          captain_id: string | null
          created_at: string
          disclosure_text: string | null
          host_name: string
          id: string
          region: string | null
          sponsor_name: string | null
          status: Database["public"]["Enums"]["field_test_status"]
          title: string
          trip_id: string | null
          updated_at: string
          user_id: string
          video_url: string | null
        }
        Insert: {
          affiliate_links?: Json
          blog_post_id?: string | null
          captain_id?: string | null
          created_at?: string
          disclosure_text?: string | null
          host_name?: string
          id?: string
          region?: string | null
          sponsor_name?: string | null
          status?: Database["public"]["Enums"]["field_test_status"]
          title: string
          trip_id?: string | null
          updated_at?: string
          user_id: string
          video_url?: string | null
        }
        Update: {
          affiliate_links?: Json
          blog_post_id?: string | null
          captain_id?: string | null
          created_at?: string
          disclosure_text?: string | null
          host_name?: string
          id?: string
          region?: string | null
          sponsor_name?: string | null
          status?: Database["public"]["Enums"]["field_test_status"]
          title?: string
          trip_id?: string | null
          updated_at?: string
          user_id?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "field_test_episodes_trip_id_user_id_fkey"
            columns: ["trip_id", "user_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      gear_inventory_items: {
        Row: {
          assigned_captain_id: string | null
          assigned_customer_id: string | null
          brand: string | null
          category: Database["public"]["Enums"]["gear_category"]
          created_at: string
          disclosure_required: boolean
          disclosure_text: string | null
          disposition: Database["public"]["Enums"]["gear_disposition"]
          estimated_retail_value: number | null
          giveaway_id: string | null
          id: string
          name: string
          related_episode_id: string | null
          related_trip_id: string | null
          review_status: Database["public"]["Enums"]["gear_review_status"]
          source_type: Database["public"]["Enums"]["gear_source_type"]
          sponsor_name: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          assigned_captain_id?: string | null
          assigned_customer_id?: string | null
          brand?: string | null
          category?: Database["public"]["Enums"]["gear_category"]
          created_at?: string
          disclosure_required?: boolean
          disclosure_text?: string | null
          disposition?: Database["public"]["Enums"]["gear_disposition"]
          estimated_retail_value?: number | null
          giveaway_id?: string | null
          id?: string
          name: string
          related_episode_id?: string | null
          related_trip_id?: string | null
          review_status?: Database["public"]["Enums"]["gear_review_status"]
          source_type?: Database["public"]["Enums"]["gear_source_type"]
          sponsor_name?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          assigned_captain_id?: string | null
          assigned_customer_id?: string | null
          brand?: string | null
          category?: Database["public"]["Enums"]["gear_category"]
          created_at?: string
          disclosure_required?: boolean
          disclosure_text?: string | null
          disposition?: Database["public"]["Enums"]["gear_disposition"]
          estimated_retail_value?: number | null
          giveaway_id?: string | null
          id?: string
          name?: string
          related_episode_id?: string | null
          related_trip_id?: string | null
          review_status?: Database["public"]["Enums"]["gear_review_status"]
          source_type?: Database["public"]["Enums"]["gear_source_type"]
          sponsor_name?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gear_inventory_items_assigned_customer_id_user_id_fkey"
            columns: ["assigned_customer_id", "user_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "gear_inventory_items_giveaway_id_fkey"
            columns: ["giveaway_id"]
            isOneToOne: false
            referencedRelation: "giveaways"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gear_inventory_items_related_episode_id_fkey"
            columns: ["related_episode_id"]
            isOneToOne: false
            referencedRelation: "field_test_episodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gear_inventory_items_related_trip_id_user_id_fkey"
            columns: ["related_trip_id", "user_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      generated_content: {
        Row: {
          body: string
          content_type: Database["public"]["Enums"]["content_type"]
          copied_at: string | null
          created_at: string
          customer_id: string | null
          generation_context: Json
          id: string
          platform: Database["public"]["Enums"]["content_platform"]
          prompt_version: string | null
          status: Database["public"]["Enums"]["content_status"]
          title: string | null
          trip_id: string
          updated_at: string
          used_at: string | null
          user_id: string
        }
        Insert: {
          body: string
          content_type: Database["public"]["Enums"]["content_type"]
          copied_at?: string | null
          created_at?: string
          customer_id?: string | null
          generation_context?: Json
          id?: string
          platform?: Database["public"]["Enums"]["content_platform"]
          prompt_version?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          title?: string | null
          trip_id: string
          updated_at?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          body?: string
          content_type?: Database["public"]["Enums"]["content_type"]
          copied_at?: string | null
          created_at?: string
          customer_id?: string | null
          generation_context?: Json
          id?: string
          platform?: Database["public"]["Enums"]["content_platform"]
          prompt_version?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          title?: string | null
          trip_id?: string
          updated_at?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "generated_content_customer_id_user_id_fkey"
            columns: ["customer_id", "user_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "generated_content_trip_id_user_id_fkey"
            columns: ["trip_id", "user_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      giveaways: {
        Row: {
          audience: Database["public"]["Enums"]["giveaway_audience"]
          created_at: string
          disclosure_text: string | null
          eligibility_rules: string | null
          end_date: string | null
          id: string
          legal_rules_text: string | null
          prize_gear_item_ids: string[]
          region: string | null
          species: string | null
          sponsor_name: string | null
          start_date: string | null
          status: Database["public"]["Enums"]["giveaway_status"]
          title: string
          updated_at: string
          user_id: string
          winner_selection_method: Database["public"]["Enums"]["winner_selection_method"]
        }
        Insert: {
          audience: Database["public"]["Enums"]["giveaway_audience"]
          created_at?: string
          disclosure_text?: string | null
          eligibility_rules?: string | null
          end_date?: string | null
          id?: string
          legal_rules_text?: string | null
          prize_gear_item_ids?: string[]
          region?: string | null
          species?: string | null
          sponsor_name?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["giveaway_status"]
          title: string
          updated_at?: string
          user_id: string
          winner_selection_method?: Database["public"]["Enums"]["winner_selection_method"]
        }
        Update: {
          audience?: Database["public"]["Enums"]["giveaway_audience"]
          created_at?: string
          disclosure_text?: string | null
          eligibility_rules?: string | null
          end_date?: string | null
          id?: string
          legal_rules_text?: string | null
          prize_gear_item_ids?: string[]
          region?: string | null
          species?: string | null
          sponsor_name?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["giveaway_status"]
          title?: string
          updated_at?: string
          user_id?: string
          winner_selection_method?: Database["public"]["Enums"]["winner_selection_method"]
        }
        Relationships: []
      }
      media_assets: {
        Row: {
          content_type: string | null
          created_at: string
          duration_seconds: number | null
          height: number | null
          id: string
          is_best_shot: boolean
          is_hero: boolean
          media_type: Database["public"]["Enums"]["media_type"]
          original_filename: string
          size_bytes: number | null
          storage_bucket: string
          storage_path: string
          trip_id: string
          updated_at: string
          user_id: string
          width: number | null
        }
        Insert: {
          content_type?: string | null
          created_at?: string
          duration_seconds?: number | null
          height?: number | null
          id?: string
          is_best_shot?: boolean
          is_hero?: boolean
          media_type: Database["public"]["Enums"]["media_type"]
          original_filename: string
          size_bytes?: number | null
          storage_bucket?: string
          storage_path: string
          trip_id: string
          updated_at?: string
          user_id: string
          width?: number | null
        }
        Update: {
          content_type?: string | null
          created_at?: string
          duration_seconds?: number | null
          height?: number | null
          id?: string
          is_best_shot?: boolean
          is_hero?: boolean
          media_type?: Database["public"]["Enums"]["media_type"]
          original_filename?: string
          size_bytes?: number | null
          storage_bucket?: string
          storage_path?: string
          trip_id?: string
          updated_at?: string
          user_id?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "media_assets_trip_id_user_id_fkey"
            columns: ["trip_id", "user_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      photo_metadata: {
        Row: {
          created_at: string
          device_make: string | null
          device_model: string | null
          extracted_metadata_status: Database["public"]["Enums"]["metadata_status"]
          generalized_region: string | null
          gps_latitude: number | null
          gps_longitude: number | null
          gps_precision: Database["public"]["Enums"]["gps_precision"]
          id: string
          location_privacy_mode: Database["public"]["Enums"]["location_privacy_mode"]
          media_asset_id: string
          original_timestamp: string | null
          trip_id: string
          updated_at: string
          upload_timestamp: string
          user_id: string
        }
        Insert: {
          created_at?: string
          device_make?: string | null
          device_model?: string | null
          extracted_metadata_status?: Database["public"]["Enums"]["metadata_status"]
          generalized_region?: string | null
          gps_latitude?: number | null
          gps_longitude?: number | null
          gps_precision?: Database["public"]["Enums"]["gps_precision"]
          id?: string
          location_privacy_mode?: Database["public"]["Enums"]["location_privacy_mode"]
          media_asset_id: string
          original_timestamp?: string | null
          trip_id: string
          updated_at?: string
          upload_timestamp?: string
          user_id: string
        }
        Update: {
          created_at?: string
          device_make?: string | null
          device_model?: string | null
          extracted_metadata_status?: Database["public"]["Enums"]["metadata_status"]
          generalized_region?: string | null
          gps_latitude?: number | null
          gps_longitude?: number | null
          gps_precision?: Database["public"]["Enums"]["gps_precision"]
          id?: string
          location_privacy_mode?: Database["public"]["Enums"]["location_privacy_mode"]
          media_asset_id?: string
          original_timestamp?: string | null
          trip_id?: string
          updated_at?: string
          upload_timestamp?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "photo_metadata_media_asset_id_fkey"
            columns: ["media_asset_id"]
            isOneToOne: true
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photo_metadata_trip_id_user_id_fkey"
            columns: ["trip_id", "user_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      profiles: {
        Row: {
          booking_url: string | null
          business_name: string | null
          captain_name: string | null
          created_at: string
          credentials: string | null
          home_port: string | null
          id: string
          onboarding_completed_at: string | null
          phone: string | null
          preferred_cta: string | null
          preferred_tone: string | null
          profile_highlight: string | null
          profile_photo_original_filename: string | null
          profile_photo_storage_bucket: string | null
          profile_photo_storage_path: string | null
          updated_at: string
          website_url: string | null
        }
        Insert: {
          booking_url?: string | null
          business_name?: string | null
          captain_name?: string | null
          created_at?: string
          credentials?: string | null
          home_port?: string | null
          id: string
          onboarding_completed_at?: string | null
          phone?: string | null
          preferred_cta?: string | null
          preferred_tone?: string | null
          profile_highlight?: string | null
          profile_photo_original_filename?: string | null
          profile_photo_storage_bucket?: string | null
          profile_photo_storage_path?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          booking_url?: string | null
          business_name?: string | null
          captain_name?: string | null
          created_at?: string
          credentials?: string | null
          home_port?: string | null
          id?: string
          onboarding_completed_at?: string | null
          phone?: string | null
          preferred_cta?: string | null
          preferred_tone?: string | null
          profile_highlight?: string | null
          profile_photo_original_filename?: string | null
          profile_photo_storage_bucket?: string | null
          profile_photo_storage_path?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      prompt_questions: {
        Row: {
          active: boolean
          category: Database["public"]["Enums"]["prompt_category"]
          created_at: string
          id: string
          question_text: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          active?: boolean
          category: Database["public"]["Enums"]["prompt_category"]
          created_at?: string
          id?: string
          question_text: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          active?: boolean
          category?: Database["public"]["Enums"]["prompt_category"]
          created_at?: string
          id?: string
          question_text?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      prompt_responses: {
        Row: {
          created_at: string
          id: string
          prompt_question_id: string
          response_type: Database["public"]["Enums"]["prompt_response_type"]
          text_response: string | null
          transcript: string | null
          trip_id: string | null
          updated_at: string
          user_id: string
          voice_note_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          prompt_question_id: string
          response_type?: Database["public"]["Enums"]["prompt_response_type"]
          text_response?: string | null
          transcript?: string | null
          trip_id?: string | null
          updated_at?: string
          user_id: string
          voice_note_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          prompt_question_id?: string
          response_type?: Database["public"]["Enums"]["prompt_response_type"]
          text_response?: string | null
          transcript?: string | null
          trip_id?: string | null
          updated_at?: string
          user_id?: string
          voice_note_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prompt_responses_prompt_question_id_fkey"
            columns: ["prompt_question_id"]
            isOneToOne: false
            referencedRelation: "prompt_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prompt_responses_trip_id_user_id_fkey"
            columns: ["trip_id", "user_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "prompt_responses_voice_note_id_fkey"
            columns: ["voice_note_id"]
            isOneToOne: false
            referencedRelation: "voice_notes"
            referencedColumns: ["id"]
          },
        ]
      }
      published_posts: {
        Row: {
          body: string
          content_type: Database["public"]["Enums"]["content_type"]
          created_at: string
          generated_content_id: string
          id: string
          media_asset_id: string | null
          platform: Database["public"]["Enums"]["content_platform"]
          published_at: string
          status: Database["public"]["Enums"]["published_post_status"]
          title: string | null
          trip_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          body: string
          content_type: Database["public"]["Enums"]["content_type"]
          created_at?: string
          generated_content_id: string
          id?: string
          media_asset_id?: string | null
          platform?: Database["public"]["Enums"]["content_platform"]
          published_at?: string
          status?: Database["public"]["Enums"]["published_post_status"]
          title?: string | null
          trip_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          content_type?: Database["public"]["Enums"]["content_type"]
          created_at?: string
          generated_content_id?: string
          id?: string
          media_asset_id?: string | null
          platform?: Database["public"]["Enums"]["content_platform"]
          published_at?: string
          status?: Database["public"]["Enums"]["published_post_status"]
          title?: string | null
          trip_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "published_posts_generated_content_id_fkey"
            columns: ["generated_content_id"]
            isOneToOne: false
            referencedRelation: "generated_content"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "published_posts_media_asset_id_fkey"
            columns: ["media_asset_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "published_posts_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      regional_insights: {
        Row: {
          confidence_level:
            | Database["public"]["Enums"]["confidence_level"]
            | null
          created_at: string
          id: string
          insight_type: Database["public"]["Enums"]["regional_insight_type"]
          private_notes: string | null
          public_summary: string | null
          region: string
          source_data_types: string[]
          species: string | null
          summary: string
          updated_at: string
          user_id: string
        }
        Insert: {
          confidence_level?:
            | Database["public"]["Enums"]["confidence_level"]
            | null
          created_at?: string
          id?: string
          insight_type: Database["public"]["Enums"]["regional_insight_type"]
          private_notes?: string | null
          public_summary?: string | null
          region: string
          source_data_types?: string[]
          species?: string | null
          summary: string
          updated_at?: string
          user_id: string
        }
        Update: {
          confidence_level?:
            | Database["public"]["Enums"]["confidence_level"]
            | null
          created_at?: string
          id?: string
          insight_type?: Database["public"]["Enums"]["regional_insight_type"]
          private_notes?: string | null
          public_summary?: string | null
          region?: string
          source_data_types?: string[]
          species?: string | null
          summary?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          completed_at: string | null
          created_at: string
          customer_id: string | null
          due_at: string | null
          id: string
          notes: string | null
          snoozed_until: string | null
          status: Database["public"]["Enums"]["task_status"]
          task_type: Database["public"]["Enums"]["task_type"]
          title: string
          trip_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          customer_id?: string | null
          due_at?: string | null
          id?: string
          notes?: string | null
          snoozed_until?: string | null
          status?: Database["public"]["Enums"]["task_status"]
          task_type: Database["public"]["Enums"]["task_type"]
          title: string
          trip_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          customer_id?: string | null
          due_at?: string | null
          id?: string
          notes?: string | null
          snoozed_until?: string | null
          status?: Database["public"]["Enums"]["task_status"]
          task_type?: Database["public"]["Enums"]["task_type"]
          title?: string
          trip_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_customer_id_user_id_fkey"
            columns: ["customer_id", "user_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "tasks_trip_id_user_id_fkey"
            columns: ["trip_id", "user_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      trip_conditions: {
        Row: {
          ai_condition_summary: string | null
          barometric_pressure: number | null
          captain_bait_activity: string | null
          captain_condition_corrections: string | null
          captain_current_notes: string | null
          captain_fish_behavior: string | null
          captain_pattern_notes: string | null
          captain_water_clarity: string | null
          captain_wind_chop: string | null
          created_at: string
          id: string
          moon_illumination_percent: number | null
          moon_phase: string | null
          next_tide_height_feet: number | null
          next_tide_time: string | null
          next_tide_type: Database["public"]["Enums"]["tide_type"] | null
          noaa_station_distance_miles: number | null
          noaa_station_id: string | null
          noaa_station_name: string | null
          noaa_station_selection_method:
            | Database["public"]["Enums"]["station_selection_method"]
            | null
          previous_tide_height_feet: number | null
          previous_tide_time: string | null
          previous_tide_type: Database["public"]["Enums"]["tide_type"] | null
          sunrise_time: string | null
          sunset_time: string | null
          tide_height_feet: number | null
          tide_stage: string | null
          trip_id: string
          updated_at: string
          user_id: string
          water_temperature_f: number | null
          weather_summary: string | null
          wind_direction: string | null
          wind_speed_mph: number | null
        }
        Insert: {
          ai_condition_summary?: string | null
          barometric_pressure?: number | null
          captain_bait_activity?: string | null
          captain_condition_corrections?: string | null
          captain_current_notes?: string | null
          captain_fish_behavior?: string | null
          captain_pattern_notes?: string | null
          captain_water_clarity?: string | null
          captain_wind_chop?: string | null
          created_at?: string
          id?: string
          moon_illumination_percent?: number | null
          moon_phase?: string | null
          next_tide_height_feet?: number | null
          next_tide_time?: string | null
          next_tide_type?: Database["public"]["Enums"]["tide_type"] | null
          noaa_station_distance_miles?: number | null
          noaa_station_id?: string | null
          noaa_station_name?: string | null
          noaa_station_selection_method?:
            | Database["public"]["Enums"]["station_selection_method"]
            | null
          previous_tide_height_feet?: number | null
          previous_tide_time?: string | null
          previous_tide_type?: Database["public"]["Enums"]["tide_type"] | null
          sunrise_time?: string | null
          sunset_time?: string | null
          tide_height_feet?: number | null
          tide_stage?: string | null
          trip_id: string
          updated_at?: string
          user_id: string
          water_temperature_f?: number | null
          weather_summary?: string | null
          wind_direction?: string | null
          wind_speed_mph?: number | null
        }
        Update: {
          ai_condition_summary?: string | null
          barometric_pressure?: number | null
          captain_bait_activity?: string | null
          captain_condition_corrections?: string | null
          captain_current_notes?: string | null
          captain_fish_behavior?: string | null
          captain_pattern_notes?: string | null
          captain_water_clarity?: string | null
          captain_wind_chop?: string | null
          created_at?: string
          id?: string
          moon_illumination_percent?: number | null
          moon_phase?: string | null
          next_tide_height_feet?: number | null
          next_tide_time?: string | null
          next_tide_type?: Database["public"]["Enums"]["tide_type"] | null
          noaa_station_distance_miles?: number | null
          noaa_station_id?: string | null
          noaa_station_name?: string | null
          noaa_station_selection_method?:
            | Database["public"]["Enums"]["station_selection_method"]
            | null
          previous_tide_height_feet?: number | null
          previous_tide_time?: string | null
          previous_tide_type?: Database["public"]["Enums"]["tide_type"] | null
          sunrise_time?: string | null
          sunset_time?: string | null
          tide_height_feet?: number | null
          tide_stage?: string | null
          trip_id?: string
          updated_at?: string
          user_id?: string
          water_temperature_f?: number | null
          weather_summary?: string | null
          wind_direction?: string | null
          wind_speed_mph?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "trip_conditions_trip_id_user_id_fkey"
            columns: ["trip_id", "user_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      trips: {
        Row: {
          actual_species: string | null
          created_at: string
          customer_id: string | null
          departure_time: string | null
          followup_status: Database["public"]["Enums"]["followup_status"]
          id: string
          internal_notes: string | null
          launch_location: string
          notable_moments: string | null
          party_size: number | null
          posting_status: Database["public"]["Enums"]["posting_status"]
          return_time: string | null
          success_summary: string | null
          target_species: string | null
          tide_notes: string | null
          trip_date: string
          trip_type: string
          updated_at: string
          user_id: string
          vessel_id: string
          water_notes: string | null
          weather_notes: string | null
        }
        Insert: {
          actual_species?: string | null
          created_at?: string
          customer_id?: string | null
          departure_time?: string | null
          followup_status?: Database["public"]["Enums"]["followup_status"]
          id?: string
          internal_notes?: string | null
          launch_location: string
          notable_moments?: string | null
          party_size?: number | null
          posting_status?: Database["public"]["Enums"]["posting_status"]
          return_time?: string | null
          success_summary?: string | null
          target_species?: string | null
          tide_notes?: string | null
          trip_date: string
          trip_type: string
          updated_at?: string
          user_id: string
          vessel_id: string
          water_notes?: string | null
          weather_notes?: string | null
        }
        Update: {
          actual_species?: string | null
          created_at?: string
          customer_id?: string | null
          departure_time?: string | null
          followup_status?: Database["public"]["Enums"]["followup_status"]
          id?: string
          internal_notes?: string | null
          launch_location?: string
          notable_moments?: string | null
          party_size?: number | null
          posting_status?: Database["public"]["Enums"]["posting_status"]
          return_time?: string | null
          success_summary?: string | null
          target_species?: string | null
          tide_notes?: string | null
          trip_date?: string
          trip_type?: string
          updated_at?: string
          user_id?: string
          vessel_id?: string
          water_notes?: string | null
          weather_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trips_customer_id_user_id_fkey"
            columns: ["customer_id", "user_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "trips_vessel_id_user_id_fkey"
            columns: ["vessel_id", "user_id"]
            isOneToOne: false
            referencedRelation: "vessels"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      vessels: {
        Row: {
          created_at: string
          draft: string | null
          features: string[]
          id: string
          is_active: boolean
          max_passengers: number | null
          name: string
          photo_original_filename: string | null
          photo_storage_bucket: string | null
          photo_storage_path: string | null
          purpose: string | null
          updated_at: string
          user_id: string
          vessel_type: string | null
        }
        Insert: {
          created_at?: string
          draft?: string | null
          features?: string[]
          id?: string
          is_active?: boolean
          max_passengers?: number | null
          name: string
          photo_original_filename?: string | null
          photo_storage_bucket?: string | null
          photo_storage_path?: string | null
          purpose?: string | null
          updated_at?: string
          user_id: string
          vessel_type?: string | null
        }
        Update: {
          created_at?: string
          draft?: string | null
          features?: string[]
          id?: string
          is_active?: boolean
          max_passengers?: number | null
          name?: string
          photo_original_filename?: string | null
          photo_storage_bucket?: string | null
          photo_storage_path?: string | null
          purpose?: string | null
          updated_at?: string
          user_id?: string
          vessel_type?: string | null
        }
        Relationships: []
      }
      voice_notes: {
        Row: {
          created_at: string
          duration_seconds: number | null
          id: string
          original_filename: string | null
          storage_bucket: string | null
          storage_path: string | null
          transcript: string | null
          transcript_status: Database["public"]["Enums"]["transcript_status"]
          trip_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          duration_seconds?: number | null
          id?: string
          original_filename?: string | null
          storage_bucket?: string | null
          storage_path?: string | null
          transcript?: string | null
          transcript_status?: Database["public"]["Enums"]["transcript_status"]
          trip_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          duration_seconds?: number | null
          id?: string
          original_filename?: string | null
          storage_bucket?: string | null
          storage_path?: string | null
          transcript?: string | null
          transcript_status?: Database["public"]["Enums"]["transcript_status"]
          trip_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "voice_notes_trip_id_user_id_fkey"
            columns: ["trip_id", "user_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_public_captain_catch_stats: {
        Args: { captain_id: string }
        Returns: {
          species: string
          total_quantity: number
          trophy_catch_id: string
          trophy_length: number
          trophy_photo_original_filename: string
          trophy_photo_storage_bucket: string
          trophy_photo_storage_path: string
          trophy_trip_date: string
          trophy_trip_id: string
          trophy_weight: number
        }[]
      }
      get_public_captain_directory: {
        Args: never
        Returns: {
          booking_url: string
          business_name: string
          captain_name: string
          home_port: string
          id: string
          profile_highlight: string
          profile_photo_original_filename: string
          profile_photo_storage_bucket: string
          profile_photo_storage_path: string
          website_url: string
        }[]
      }
      get_public_captain_profile: {
        Args: { captain_id: string }
        Returns: {
          booking_url: string
          business_name: string
          captain_name: string
          credentials: string
          home_port: string
          id: string
          preferred_cta: string
          preferred_tone: string
          profile_highlight: string
          profile_photo_original_filename: string
          profile_photo_storage_bucket: string
          profile_photo_storage_path: string
          website_url: string
        }[]
      }
      get_public_captain_vessel: {
        Args: { captain_id: string; vessel_id: string }
        Returns: {
          draft: string
          features: string[]
          id: string
          max_passengers: number
          name: string
          photo_original_filename: string
          photo_storage_bucket: string
          photo_storage_path: string
          purpose: string
          vessel_type: string
        }[]
      }
      get_public_captain_vessels: {
        Args: { captain_id: string }
        Returns: {
          draft: string
          features: string[]
          id: string
          max_passengers: number
          name: string
          photo_original_filename: string
          photo_storage_bucket: string
          photo_storage_path: string
          purpose: string
          vessel_type: string
        }[]
      }
    }
    Enums: {
      catch_verification_status:
        | "captain_logged"
        | "customer_submitted"
        | "captain_verified"
        | "rejected"
        | "unverified"
      confidence_level: "low" | "moderate" | "high"
      content_platform: "facebook" | "instagram" | "general" | "sms" | "email"
      content_status: "generated" | "edited" | "copied" | "used" | "discarded"
      content_type: "social_post" | "trip_recap" | "followup_message"
      field_test_status: "planned" | "recorded" | "drafting" | "published"
      followup_status: "none" | "due" | "completed" | "skipped"
      gear_category:
        | "rod"
        | "reel"
        | "lure"
        | "line"
        | "electronics"
        | "cooler"
        | "apparel"
        | "boat_accessory"
        | "safety"
        | "other"
      gear_disposition:
        | "undecided"
        | "kept_by_mike"
        | "given_to_captain"
        | "given_to_client"
        | "reserved_for_giveaway"
        | "returned_to_sponsor"
        | "discarded"
      gear_review_status:
        | "not_reviewed"
        | "scheduled"
        | "in_testing"
        | "reviewed"
        | "published"
      gear_source_type:
        | "purchased"
        | "sponsor_provided"
        | "affiliate_sample"
        | "manufacturer_sample"
        | "local_shop_partner"
        | "other"
      giveaway_audience: "captains" | "charter_clients" | "both"
      giveaway_status: "draft" | "active" | "closed" | "fulfilled"
      gps_precision: "exact" | "approximate" | "unknown"
      keep_release_status: "kept" | "released" | "mixed" | "unknown"
      location_privacy_mode: "private_exact" | "generalized_region" | "hidden"
      media_type: "image" | "video"
      metadata_status:
        | "not_started"
        | "completed"
        | "failed"
        | "stripped_or_unavailable"
      posting_status: "not_started" | "generated" | "posted" | "skipped"
      prompt_category:
        | "trip_recap"
        | "fishing_report"
        | "gear_review"
        | "promotion"
        | "conditions"
      prompt_response_type: "text" | "voice"
      published_post_status: "published" | "unpublished"
      regional_insight_type:
        | "species_activity"
        | "tide_pattern"
        | "seasonal_pattern"
        | "moon_phase_pattern"
        | "gear_pattern"
        | "bait_pattern"
        | "customer_interest"
        | "booking_opportunity"
      station_selection_method: "nearest" | "captain_preferred" | "manual"
      task_status: "open" | "completed" | "snoozed" | "skipped"
      task_type:
        | "post_trip"
        | "follow_up_customer"
        | "reuse_trip_proof"
        | "request_testimonial"
      tide_type: "high" | "low"
      transcript_status: "not_started" | "processing" | "completed" | "failed"
      winner_selection_method:
        | "manual"
        | "random"
        | "captain_verified_contest"
        | "largest_fish"
        | "best_photo"
        | "best_story"
        | "other"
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
      catch_verification_status: [
        "captain_logged",
        "customer_submitted",
        "captain_verified",
        "rejected",
        "unverified",
      ],
      confidence_level: ["low", "moderate", "high"],
      content_platform: ["facebook", "instagram", "general", "sms", "email"],
      content_status: ["generated", "edited", "copied", "used", "discarded"],
      content_type: ["social_post", "trip_recap", "followup_message"],
      field_test_status: ["planned", "recorded", "drafting", "published"],
      followup_status: ["none", "due", "completed", "skipped"],
      gear_category: [
        "rod",
        "reel",
        "lure",
        "line",
        "electronics",
        "cooler",
        "apparel",
        "boat_accessory",
        "safety",
        "other",
      ],
      gear_disposition: [
        "undecided",
        "kept_by_mike",
        "given_to_captain",
        "given_to_client",
        "reserved_for_giveaway",
        "returned_to_sponsor",
        "discarded",
      ],
      gear_review_status: [
        "not_reviewed",
        "scheduled",
        "in_testing",
        "reviewed",
        "published",
      ],
      gear_source_type: [
        "purchased",
        "sponsor_provided",
        "affiliate_sample",
        "manufacturer_sample",
        "local_shop_partner",
        "other",
      ],
      giveaway_audience: ["captains", "charter_clients", "both"],
      giveaway_status: ["draft", "active", "closed", "fulfilled"],
      gps_precision: ["exact", "approximate", "unknown"],
      keep_release_status: ["kept", "released", "mixed", "unknown"],
      location_privacy_mode: ["private_exact", "generalized_region", "hidden"],
      media_type: ["image", "video"],
      metadata_status: [
        "not_started",
        "completed",
        "failed",
        "stripped_or_unavailable",
      ],
      posting_status: ["not_started", "generated", "posted", "skipped"],
      prompt_category: [
        "trip_recap",
        "fishing_report",
        "gear_review",
        "promotion",
        "conditions",
      ],
      prompt_response_type: ["text", "voice"],
      published_post_status: ["published", "unpublished"],
      regional_insight_type: [
        "species_activity",
        "tide_pattern",
        "seasonal_pattern",
        "moon_phase_pattern",
        "gear_pattern",
        "bait_pattern",
        "customer_interest",
        "booking_opportunity",
      ],
      station_selection_method: ["nearest", "captain_preferred", "manual"],
      task_status: ["open", "completed", "snoozed", "skipped"],
      task_type: [
        "post_trip",
        "follow_up_customer",
        "reuse_trip_proof",
        "request_testimonial",
      ],
      tide_type: ["high", "low"],
      transcript_status: ["not_started", "processing", "completed", "failed"],
      winner_selection_method: [
        "manual",
        "random",
        "captain_verified_contest",
        "largest_fish",
        "best_photo",
        "best_story",
        "other",
      ],
    },
  },
} as const
