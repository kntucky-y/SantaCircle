
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "assignments": {
                  Row: {
                    "event_id": string,"giver_id": string,"recipient_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "event_id": string,"giver_id": string,"recipient_id": string
                  }
                  Update: {
                    "event_id"?: string,"giver_id"?: string,"recipient_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "assignments_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "assignments_event_id_giver_id_fkey"
      columns: ["event_id","giver_id"]
isOneToOne: true
      referencedRelation: "participants"
      referencedColumns: ["event_id","id"]
    },{
      foreignKeyName: "assignments_event_id_recipient_id_fkey"
      columns: ["event_id","recipient_id"]
isOneToOne: true
      referencedRelation: "participants"
      referencedColumns: ["event_id","id"]
    }
                  ]
                },"events": {
                  Row: {
                    "budget_amount": number | null,"budget_min": number | null,"budget_max": number | null,"use_codenames": boolean,"created_at": string,"currency": string,"draw_count": number,"drawn_at": string | null,"exchange_date": string | null,"id": string,"join_code": string,"name": string,"note": string | null,"owner_id": string,"status": Database["public"]['Enums']["event_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "budget_amount"?: number | null,"budget_min"?: number | null,"budget_max"?: number | null,"use_codenames"?: boolean,"created_at"?: string,"currency"?: string,"draw_count"?: number,"drawn_at"?: string | null,"exchange_date"?: string | null,"id"?: string,"join_code"?: string,"name": string,"note"?: string | null,"owner_id"?: string,"status"?: Database["public"]['Enums']["event_status"]
                  }
                  Update: {
                    "budget_amount"?: number | null,"budget_min"?: number | null,"budget_max"?: number | null,"use_codenames"?: boolean,"created_at"?: string,"currency"?: string,"draw_count"?: number,"drawn_at"?: string | null,"exchange_date"?: string | null,"id"?: string,"join_code"?: string,"name"?: string,"note"?: string | null,"owner_id"?: string,"status"?: Database["public"]['Enums']["event_status"]
                  }
                  Relationships: [
                    
                  ]
                },"exclusions": {
                  Row: {
                    "a_id": string,"b_id": string,"event_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "a_id": string,"b_id": string,"event_id": string
                  }
                  Update: {
                    "a_id"?: string,"b_id"?: string,"event_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "exclusions_event_id_a_id_fkey"
      columns: ["event_id","a_id"]
isOneToOne: false
      referencedRelation: "participants"
      referencedColumns: ["event_id","id"]
    },{
      foreignKeyName: "exclusions_event_id_b_id_fkey"
      columns: ["event_id","b_id"]
isOneToOne: false
      referencedRelation: "participants"
      referencedColumns: ["event_id","id"]
    },{
      foreignKeyName: "exclusions_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["id"]
    }
                  ]
                },"participant_sessions": {
                  Row: {
                    "created_at": string,"expires_at": string,"participant_id": string,"token_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"expires_at"?: string,"participant_id": string,"token_hash": string
                  }
                  Update: {
                    "created_at"?: string,"expires_at"?: string,"participant_id"?: string,"token_hash"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "participant_sessions_participant_id_fkey"
      columns: ["participant_id"]
isOneToOne: false
      referencedRelation: "participants"
      referencedColumns: ["id"]
    }
                  ]
                },"participants": {
                  Row: {
                    "avatar": string,"codename": string,"draw_avatar": string | null,"draw_position": number | null,"gender": string | null,"event_id": string,"failed_pins": number,"id": string,"joined_at": string,"locked_until": string | null,"name": string,"name_key": string,"pin_hash": string | null,"pin_reset_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar"?: string,"codename"?: string,"draw_avatar"?: string | null,"draw_position"?: number | null,"gender"?: string | null,"event_id": string,"failed_pins"?: number,"id"?: string,"joined_at"?: string,"locked_until"?: string | null,"name": string,"name_key"?: never,"pin_hash"?: string | null,"pin_reset_at"?: string | null
                  }
                  Update: {
                    "avatar"?: string,"codename"?: string,"draw_avatar"?: string | null,"draw_position"?: number | null,"gender"?: string | null,"event_id"?: string,"failed_pins"?: number,"id"?: string,"joined_at"?: string,"locked_until"?: string | null,"name"?: string,"name_key"?: never,"pin_hash"?: string | null,"pin_reset_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "participants_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["id"]
    }
                  ]
                },"rate_limits": {
                  Row: {
                    "hits": number,"key": string,"window_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "hits"?: number,"key": string,"window_start"?: string
                  }
                  Update: {
                    "hits"?: number,"key"?: string,"window_start"?: string
                  }
                  Relationships: [
                    
                  ]
                },"wishlist_items": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"note": string | null,"participant_id": string,"position": number,"url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"note"?: string | null,"participant_id": string,"position"?: number,"url"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"note"?: string | null,"participant_id"?: string,"position"?: number,"url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "wishlist_items_participant_id_fkey"
      columns: ["participant_id"]
isOneToOne: false
      referencedRelation: "participants"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "cancel_event":
{ Args: { "p_event_id": string }; Returns: undefined
                           },
"event_people":
{ Args: { "p_event_id": string }; Returns: {
              "avatar": string,"has_codename": boolean,"has_pin": boolean,"has_wishlist": boolean,"id": string,"joined_at": string,"name": string
            }[]
                           },
"hit_rate_limit":
{ Args: { "p_key": string,"p_max": number,"p_window_seconds": number }; Returns: boolean
                           },
"join_event":
{ Args: { "p_avatar": string,"p_code": string,"p_codename": string,"p_name": string,"p_pin": string,"p_token_hash": string }; Returns: string
                           },
"reset_pin":
{ Args: { "p_participant_id": string }; Returns: undefined
                           },
"save_draw":
{ Args: { "p_event_id": string,"p_owner_id": string,"p_pairs": Json }; Returns: undefined
                           },
"sign_in_participant":
{ Args: { "p_code": string,"p_participant_id": string,"p_pin": string,"p_token_hash": string }; Returns: string
                           },
"update_participant_names":
{ Args: { "p_codename": string,"p_name": string,"p_token_hash": string }; Returns: undefined
                           },
"undo_draw":
{ Args: { "p_event_id": string }; Returns: undefined
                           }
          }
          Enums: {
            "event_status": "open"|"drawn"|"cancelled"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "event_status": ["open", "drawn", "cancelled"]
          }
        }
} as const
