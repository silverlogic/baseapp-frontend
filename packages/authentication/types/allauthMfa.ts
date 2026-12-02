export type TotpSetup = { active: false; secret: string; totpUrl: string } | { active: true }

export interface RecoveryCodesState {
  unusedCodes: string[]
  totalCodeCount: number
}

export interface AllAuthErrorBody {
  status?: number
  data?: { flows?: Array<{ id: string; isPending?: boolean; is_pending?: boolean }> }
  meta?: { secret?: string; totp_url?: string; [key: string]: unknown }
  errors?: Array<{ message: string; code?: string; param?: string }>
}
