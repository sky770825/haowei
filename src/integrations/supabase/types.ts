/** Supabase 自動產生之型別，可透過 `supabase gen types typescript` 重新產生。勿手動拆檔以保持 Database 型別一致。 */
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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          address: string
          booking_date: string
          booking_number: string
          created_at: string
          customer_id: string | null
          customer_name: string
          description: string | null
          id: string
          phone: string
          status: string
          time_slot: string
          updated_at: string
        }
        Insert: {
          address: string
          booking_date: string
          booking_number: string
          created_at?: string
          customer_id?: string | null
          customer_name: string
          description?: string | null
          id?: string
          phone: string
          status?: string
          time_slot: string
          updated_at?: string
        }
        Update: {
          address?: string
          booking_date?: string
          booking_number?: string
          created_at?: string
          customer_id?: string | null
          customer_name?: string
          description?: string | null
          id?: string
          phone?: string
          status?: string
          time_slot?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          address: string | null
          created_at: string
          email: string | null
          id: string
          name: string
          notes: string | null
          phone: string
          tags: string[] | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          phone: string
          tags?: string[] | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string
          tags?: string[] | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      inventory_items: {
        Row: {
          category: string | null
          created_at: string
          id: string
          item_name: string
          min_stock: number
          quantity: number
          sku: string
          status: string
          unit: string
          unit_cost: number
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          item_name: string
          min_stock?: number
          quantity?: number
          sku: string
          status?: string
          unit: string
          unit_cost?: number
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          item_name?: string
          min_stock?: number
          quantity?: number
          sku?: string
          status?: string
          unit?: string
          unit_cost?: number
          updated_at?: string
        }
        Relationships: []
      }
      order_stages: {
        Row: {
          end_date: string | null
          id: string
          order_id: string
          sort_order: number
          stage_name: string
          start_date: string | null
          status: string
        }
        Insert: {
          end_date?: string | null
          id?: string
          order_id: string
          sort_order?: number
          stage_name: string
          start_date?: string | null
          status?: string
        }
        Update: {
          end_date?: string | null
          id?: string
          order_id?: string
          sort_order?: number
          stage_name?: string
          start_date?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_stages_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: string
          created_at: string
          customer_id: string
          id: string
          order_number: string
          paid_amount: number
          payment_status: string
          quote_id: string | null
          status: string
          total: number
          updated_at: string
        }
        Insert: {
          address: string
          created_at?: string
          customer_id: string
          id?: string
          order_number: string
          paid_amount?: number
          payment_status?: string
          quote_id?: string | null
          status?: string
          total?: number
          updated_at?: string
        }
        Update: {
          address?: string
          created_at?: string
          customer_id?: string
          id?: string
          order_number?: string
          paid_amount?: number
          payment_status?: string
          quote_id?: string | null
          status?: string
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          customer_id: string
          due_date: string | null
          id: string
          notes: string | null
          order_id: string
          paid_date: string | null
          payment_method: string | null
          payment_number: string
          status: string
        }
        Insert: {
          amount: number
          created_at?: string
          customer_id: string
          due_date?: string | null
          id?: string
          notes?: string | null
          order_id: string
          paid_date?: string | null
          payment_method?: string | null
          payment_number: string
          status?: string
        }
        Update: {
          amount?: number
          created_at?: string
          customer_id?: string
          due_date?: string | null
          id?: string
          notes?: string | null
          order_id?: string
          paid_date?: string | null
          payment_method?: string | null
          payment_number?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      quote_items: {
        Row: {
          id: string
          item_name: string
          quantity: number
          quote_id: string
          sort_order: number
          subtotal: number
          unit: string
          unit_price: number
        }
        Insert: {
          id?: string
          item_name: string
          quantity?: number
          quote_id: string
          sort_order?: number
          subtotal?: number
          unit: string
          unit_price?: number
        }
        Update: {
          id?: string
          item_name?: string
          quantity?: number
          quote_id?: string
          sort_order?: number
          subtotal?: number
          unit?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "quote_items_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          created_at: string
          created_by: string | null
          customer_id: string
          discount: number
          id: string
          quote_number: string
          status: string
          subtotal: number
          total: number
          updated_at: string
          valid_until: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          customer_id: string
          discount?: number
          id?: string
          quote_number: string
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          customer_id?: string
          discount?: number
          id?: string
          quote_number?: string
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quotes_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      work_orders: {
        Row: {
          assignee_id: string | null
          assignee_name: string | null
          created_at: string
          description: string | null
          id: string
          notes: string | null
          order_id: string
          scheduled_date: string
          scheduled_time: string
          status: string
          updated_at: string
          work_order_number: string
        }
        Insert: {
          assignee_id?: string | null
          assignee_name?: string | null
          created_at?: string
          description?: string | null
          id?: string
          notes?: string | null
          order_id: string
          scheduled_date: string
          scheduled_time: string
          status?: string
          updated_at?: string
          work_order_number: string
        }
        Update: {
          assignee_id?: string | null
          assignee_name?: string | null
          created_at?: string
          description?: string | null
          id?: string
          notes?: string | null
          order_id?: string
          scheduled_date?: string
          scheduled_time?: string
          status?: string
          updated_at?: string
          work_order_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_orders_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      cases: {
        Row: {
          id: string
          case_number: string
          source: string
          customer_id: string | null
          customer_name: string
          phone: string
          email: string | null
          line_user_id: string | null
          service_category: string | null
          address: string | null
          area: string | null
          preferred_time: string | null
          status: string
          assignee_user_id: string | null
          vendor_id: string | null
          tags: string[] | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          case_number: string
          source: string
          customer_id?: string | null
          customer_name: string
          phone: string
          email?: string | null
          line_user_id?: string | null
          service_category?: string | null
          address?: string | null
          area?: string | null
          preferred_time?: string | null
          status?: string
          assignee_user_id?: string | null
          vendor_id?: string | null
          tags?: string[] | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          case_number?: string
          source?: string
          customer_id?: string | null
          customer_name?: string
          phone?: string
          email?: string | null
          line_user_id?: string | null
          service_category?: string | null
          address?: string | null
          area?: string | null
          preferred_time?: string | null
          status?: string
          assignee_user_id?: string | null
          vendor_id?: string | null
          tags?: string[] | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cases_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      intake_logs: {
        Row: {
          id: string
          case_id: string
          channel: string
          raw_content: string | null
          attachments: string[] | null
          created_at: string
        }
        Insert: {
          id?: string
          case_id: string
          channel: string
          raw_content?: string | null
          attachments?: string[] | null
          created_at?: string
        }
        Update: {
          case_id?: string
          channel?: string
          raw_content?: string | null
          attachments?: string[] | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "intake_logs_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      case_status_logs: {
        Row: {
          id: string
          case_id: string
          from_status: string | null
          to_status: string
          changed_by: string | null
          note: string | null
          created_at: string
        }
        Insert: {
          id?: string
          case_id: string
          from_status?: string | null
          to_status: string
          changed_by?: string | null
          note?: string | null
          created_at?: string
        }
        Update: {
          case_id?: string
          from_status?: string | null
          to_status?: string
          changed_by?: string | null
          note?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_status_logs_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      labor_reports: {
        Row: {
          id: string
          form_number: string
          form_date: string
          category: string
          case_number: string | null
          service_payment_desc: string
          withholding_code: string | null
          name: string
          phone: string
          birthday: string
          id_number: string
          nationality: string
          address: string
          account_name: string
          bank_name: string
          bank_code: string
          branch_name: string
          branch_code: string
          bank_account: string
          signature_data: string | null
          attachments_meta: Json
          vendor_link_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          form_number: string
          form_date: string
          category: string
          case_number?: string | null
          service_payment_desc: string
          withholding_code?: string | null
          name: string
          phone: string
          birthday: string
          id_number: string
          nationality: string
          address: string
          account_name: string
          bank_name: string
          bank_code: string
          branch_name: string
          branch_code: string
          bank_account: string
          signature_data?: string | null
          attachments_meta?: Json
          vendor_link_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          form_number?: string
          form_date?: string
          category?: string
          case_number?: string | null
          service_payment_desc?: string
          withholding_code?: string | null
          name?: string
          phone?: string
          birthday?: string
          id_number?: string
          nationality?: string
          address?: string
          account_name?: string
          bank_name?: string
          bank_code?: string
          branch_name?: string
          branch_code?: string
          bank_account?: string
          signature_data?: string | null
          attachments_meta?: Json
          vendor_link_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "labor_reports_vendor_link_id_fkey"
            columns: ["vendor_link_id"]
            isOneToOne: false
            referencedRelation: "vendor_labor_links"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_labor_links: {
        Row: {
          id: string
          name: string
          slug: string
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          slug?: string
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_customer_id_for_user: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      is_staff_or_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "staff" | "customer"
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
      app_role: ["admin", "staff", "customer"],
    },
  },
} as const
