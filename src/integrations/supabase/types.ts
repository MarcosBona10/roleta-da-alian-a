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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      alianca_secrets: {
        Row: {
          alianca_id: string
          master_hash: string | null
          pin_hash: string
          room_hash: string | null
        }
        ComputedFields: never
        Insert: {
          alianca_id: string
          master_hash?: string | null
          pin_hash: string
          room_hash?: string | null
        }
        Update: {
          alianca_id?: string
          master_hash?: string | null
          pin_hash?: string
          room_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "alianca_secrets_alianca_id_fkey"
            columns: ["alianca_id"]
            isOneToOne: true
            referencedRelation: "aliancas"
            referencedColumns: ["id"]
          },
        ]
      }
      aliancas: {
        Row: {
          brasao: string | null
          created_at: string
          id: string
          inscricoes_abertas: boolean
          nome: string
          slug: string
          spin_at: string | null
          spin_count: number | null
          spin_id: string | null
          spin_index: number | null
          spin_winner: string | null
        }
        ComputedFields: never
        Insert: {
          brasao?: string | null
          created_at?: string
          id?: string
          inscricoes_abertas?: boolean
          nome: string
          slug: string
          spin_at?: string | null
          spin_count?: number | null
          spin_id?: string | null
          spin_index?: number | null
          spin_winner?: string | null
        }
        Update: {
          brasao?: string | null
          created_at?: string
          id?: string
          inscricoes_abertas?: boolean
          nome?: string
          slug?: string
          spin_at?: string | null
          spin_count?: number | null
          spin_id?: string | null
          spin_index?: number | null
          spin_winner?: string | null
        }
        Relationships: []
      }
      historico: {
        Row: {
          alianca_id: string
          id: string
          nickname: string
          patente: string | null
          sorteado_em: string
          vip: string | null
        }
        ComputedFields: never
        Insert: {
          alianca_id: string
          id?: string
          nickname: string
          patente?: string | null
          sorteado_em?: string
          vip?: string | null
        }
        Update: {
          alianca_id?: string
          id?: string
          nickname?: string
          patente?: string | null
          sorteado_em?: string
          vip?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historico_alianca_id_fkey"
            columns: ["alianca_id"]
            isOneToOne: false
            referencedRelation: "aliancas"
            referencedColumns: ["id"]
          },
        ]
      }
      participante_bloqueios: {
        Row: {
          alianca_id: string
          bloqueado_ate: string
          nickname_key: string
        }
        ComputedFields: never
        Insert: {
          alianca_id: string
          bloqueado_ate: string
          nickname_key: string
        }
        Update: {
          alianca_id?: string
          bloqueado_ate?: string
          nickname_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "participante_bloqueios_alianca_id_fkey"
            columns: ["alianca_id"]
            isOneToOne: false
            referencedRelation: "aliancas"
            referencedColumns: ["id"]
          },
        ]
      }
      participantes: {
        Row: {
          alianca_id: string
          created_at: string
          id: string
          nickname: string
          patente: string | null
        }
        ComputedFields: never
        Insert: {
          alianca_id: string
          created_at?: string
          id?: string
          nickname: string
          patente?: string | null
        }
        Update: {
          alianca_id?: string
          created_at?: string
          id?: string
          nickname?: string
          patente?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "participantes_alianca_id_fkey"
            columns: ["alianca_id"]
            isOneToOne: false
            referencedRelation: "aliancas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _check_master: {
        Args: { _mestra: string; _slug: string }
        Returns: string
      }
      _check_pin: { Args: { _pin: string; _slug: string }; Returns: string }
      _check_room: { Args: { _senha: string; _slug: string }; Returns: string }
      _inserir_nick: {
        Args: { _id: string; _nick: string }
        Returns: undefined
      }
      _sorteio_em_cooldown: {
        Args: { _agora: string; _sorteado_em: string }
        Returns: boolean
      }
      acessar_sala: { Args: { _pin: string; _slug: string }; Returns: Json }
      admin_adicionar: {
        Args: { _nick: string; _pin: string; _slug: string }
        Returns: undefined
      }
      admin_adicionar_com_patente: {
        Args: { _nick: string; _patente: string; _pin: string; _slug: string }
        Returns: undefined
      }
      admin_apagar: {
        Args: { _pin: string; _slug: string }
        Returns: undefined
      }
      admin_brasao: {
        Args: { _img: string; _pin: string; _slug: string }
        Returns: undefined
      }
      admin_girar: { Args: { _pin: string; _slug: string }; Returns: string }
      admin_inscricoes: {
        Args: { _abertas: boolean; _pin: string; _slug: string }
        Returns: undefined
      }
      admin_limpar: {
        Args: { _pin: string; _slug: string }
        Returns: undefined
      }
      admin_redefinir_historico: {
        Args: { _pin: string; _slug: string }
        Returns: undefined
      }
      admin_remover: {
        Args: { _participante: string; _pin: string; _slug: string }
        Returns: undefined
      }
      admin_verificar: {
        Args: { _pin: string; _slug: string }
        Returns: boolean
      }
      admin_vip: {
        Args: { _historico: string; _pin: string; _slug: string; _vip: string }
        Returns: undefined
      }
      criar_alianca: {
        Args: { _nome: string; _pin: string; _slug: string }
        Returns: string
      }
      criar_sala: {
        Args: {
          _mestra: string
          _nome: string
          _pin: string
          _senha: string
          _slug: string
        }
        Returns: string
      }
      listar_salas: {
        Args: Record<PropertyKey, never>
        Returns: {
          nome: string
          slug: string
        }[]
      }
      participar: { Args: { _nick: string; _slug: string }; Returns: undefined }
      participar_com_patente: {
        Args: { _nick: string; _patente: string; _senha: string; _slug: string }
        Returns: undefined
      }
      participar_sala: {
        Args: { _nick: string; _senha: string; _slug: string }
        Returns: undefined
      }
      r5_apagar: {
        Args: { _mestra: string; _slug: string }
        Returns: undefined
      }
      r5_trocar_pin: {
        Args: { _mestra: string; _novo_pin: string; _slug: string }
        Returns: undefined
      }
      sala_brasao: { Args: { _senha: string; _slug: string }; Returns: string }
      sala_info: {
        Args: { _slug: string }
        Returns: {
          nome: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
