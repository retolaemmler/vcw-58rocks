import type { ComponentType } from 'npm:react@18.3.1'
import { template as ticketConfirmation } from './ticket-confirmation.tsx'
import { retoTemplate, remyTemplate } from './ticket-notification.tsx'
import { template as giftVoucher, retoTemplate as giftVoucherReto, remyTemplate as giftVoucherRemy } from './gift-voucher.tsx'

export interface TemplateEntry {
  component: ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  displayName?: string
  previewData?: Record<string, any>
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string
}

/**
 * Template registry — maps template names to their React Email components.
 * Import and register new templates here after creating them in this directory.
 *
 * Example:
 *   import { template as welcomeTemplate } from './welcome.tsx'
 *   // then add to TEMPLATES: 'welcome': welcomeTemplate
 */
export const TEMPLATES: Record<string, TemplateEntry> = {
  'ticket-confirmation': ticketConfirmation,
  'ticket-notification-reto': retoTemplate,
  'ticket-notification-remy': remyTemplate,
  'gift-voucher-confirmation': giftVoucher,
  'gift-voucher-notification-reto': giftVoucherReto,
  'gift-voucher-notification-remy': giftVoucherRemy,
}
