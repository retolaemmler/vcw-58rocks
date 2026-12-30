// Gift voucher rules shared by the Stripe webhook and the app's server code.
// No runtime-specific imports: this file runs in both environments and in tests.
export const VOUCHER_KIND = 'gift_voucher'
export const VOUCHER_PRICE_CHF = 299

// 32 unambiguous characters (no I, O, 0, 1), so one random byte maps without bias.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_PATTERN = /^VCW[A-HJ-NP-Z2-9]{12}$/

function format(compact: string) {
  return `VCW-${compact.slice(3, 7)}-${compact.slice(7, 11)}-${compact.slice(11, 15)}`
}

export function generateVoucherCode(bytes: Uint8Array = crypto.getRandomValues(new Uint8Array(12))) {
  if (bytes.length !== 12) throw new Error('Voucher codes need 12 random bytes')
  return format(`VCW${Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join('')}`)
}

/** Accepts a code typed with or without dashes, spaces or lower case; null when it is not a voucher code. */
export function normalizeVoucherCode(input: string) {
  const compact = input.toUpperCase().replace(/[^A-Z0-9]/g, '')
  return CODE_PATTERN.test(compact) ? format(compact) : null
}

export interface VoucherPurchase {
  sessionId: string
  email: string | null
  name: string | null
  amountTotal: number
  currency: string
}

export interface VoucherStore {
  findCodeBySession(sessionId: string): Promise<string | null>
  /** Returns false when a voucher for this payment already exists. */
  insert(row: VoucherPurchase & { code: string }): Promise<boolean>
  /** Marks an unused, still valid voucher as used by this booking; false otherwise. */
  markRedeemed(code: string, sessionId: string): Promise<boolean>
  findRedeemedSession(code: string): Promise<string | null>
  /** Switches off the voucher bought in this checkout; null when the checkout bought no voucher. */
  revoke(purchaseSessionId: string, reason: VoucherReversalReason): Promise<RevokedVoucher | null>
  /** Switches a voucher back on, only when it was switched off for a dispute. */
  restoreAfterDispute(purchaseSessionId: string): Promise<boolean>
}

export type VoucherReversalReason = 'refund' | 'dispute'
export interface RevokedVoucher { code: string; reservedSessionId: string | null; redeemedSessionId: string | null }
export interface VoucherReversal { action: 'revoke' | 'restore'; reason: VoucherReversalReason; paymentIntentId: string }

/** Reads a Stripe event: money for a payment went back (refund or bank dispute), or a dispute was won. */
// deno-lint-ignore no-explicit-any
export function voucherReversalFromEvent(event: { type?: string; data?: { object?: any } }): VoucherReversal | null {
  const object = event.data?.object
  const intent = typeof object?.payment_intent === 'string' ? object.payment_intent : object?.payment_intent?.id
  if (typeof intent !== 'string' || !intent) return null
  if (event.type === 'charge.refunded') return { action: 'revoke', reason: 'refund', paymentIntentId: intent }
  if (event.type === 'charge.dispute.created') return { action: 'revoke', reason: 'dispute', paymentIntentId: intent }
  if (event.type === 'charge.dispute.closed' && object.status === 'won') return { action: 'restore', reason: 'dispute', paymentIntentId: intent }
  return null
}

/** A voucher whose payment went back can no longer book a seat; a won dispute makes it valid again. */
export async function applyVoucherReversal(store: VoucherStore, purchaseSessionId: string, reversal: Pick<VoucherReversal, 'action' | 'reason'>) {
  if (reversal.action === 'restore') return (await store.restoreAfterDispute(purchaseSessionId)) ? { restored: true as const } : null
  const voucher = await store.revoke(purchaseSessionId, reversal.reason)
  return voucher ? { restored: false as const, ...voucher } : null
}

/** One voucher per paid checkout, however often Stripe repeats the event. */
export async function issueVoucher(store: VoucherStore, purchase: VoucherPurchase, makeCode = generateVoucherCode) {
  const existing = await store.findCodeBySession(purchase.sessionId)
  if (existing) return existing
  const code = makeCode()
  if (await store.insert({ ...purchase, code })) return code
  const stored = await store.findCodeBySession(purchase.sessionId)
  if (!stored) throw new Error('Voucher could not be saved')
  return stored
}

/** A voucher pays for exactly one booking; a repeated event for that same booking stays valid. */
export async function redeemVoucher(store: VoucherStore, rawCode: string, sessionId: string) {
  const code = normalizeVoucherCode(rawCode)
  if (!code) return false
  if (await store.markRedeemed(code, sessionId)) return true
  return (await store.findRedeemedSession(code)) === sessionId
}

export interface VoucherEmailData {
  sessionId: string; email: string; name: string; amount: string; code: string; redeemUrl: string; cardUrl: string
}
type Sender = (template: string, recipient: string, options: { templateData: Record<string, unknown>; idempotencyKey: string }) => Promise<{ sent: boolean; reason?: string }>

export async function dispatchVoucherEmails(data: VoucherEmailData, send: Sender) {
  const { sessionId, ...templateData } = data
  const results = await Promise.allSettled([
    send('gift-voucher-confirmation', data.email, { templateData, idempotencyKey: `gift-voucher-confirmation-${sessionId}` }),
    send('gift-voucher-notification-reto', 'rlaemmler@gmail.com', { templateData, idempotencyKey: `gift-voucher-notification-reto-${sessionId}` }),
    send('gift-voucher-notification-remy', 'remy.blaettler@gmail.com', { templateData, idempotencyKey: `gift-voucher-notification-remy-${sessionId}` }),
  ])
  const failure = results.find((result) => result.status === 'rejected')
  if (failure?.status === 'rejected') throw failure.reason
  return results
}
