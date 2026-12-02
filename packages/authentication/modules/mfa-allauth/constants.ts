export const MFA_ALLAUTH_API_KEY = {
  all: ['allauth-mfa'] as const,
  totpSetup: () => [...MFA_ALLAUTH_API_KEY.all, 'totp-setup'] as const,
  recoveryCodes: () => [...MFA_ALLAUTH_API_KEY.all, 'recovery-codes'] as const,
}
