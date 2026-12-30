import { describe, it, expect, vi } from 'vitest'
import {
  applyVoucherReversal, dispatchVoucherEmails, generateVoucherCode, issueVoucher, normalizeVoucherCode, redeemVoucher, voucherReversalFromEvent,
  VOUCHER_PRICE_CHF, type VoucherStore,
} from '../../supabase/functions/_shared/gift-vouchers'

vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: {} }))

function memoryStore() {
  const rows: { code: string; sessionId: string; redeemedBy: string | null; revoked: string | null }[] = []
  const store: VoucherStore = {
    findCodeBySession: async (sessionId) => rows.find((row) => row.sessionId === sessionId)?.code ?? null,
    insert: async (row) => {
      if (rows.some((existing) => existing.sessionId === row.sessionId)) return false
      rows.push({ code: row.code, sessionId: row.sessionId, redeemedBy: null, revoked: null })
      return true
    },
    markRedeemed: async (code, sessionId) => {
      const row = rows.find((existing) => existing.code === code && !existing.redeemedBy && !existing.revoked)
      if (!row) return false
      row.redeemedBy = sessionId
      return true
    },
    findRedeemedSession: async (code) => rows.find((row) => row.code === code)?.redeemedBy ?? null,
    revoke: async (sessionId, reason) => {
      const row = rows.find((existing) => existing.sessionId === sessionId)
      if (!row) return null
      row.revoked ??= reason
      return { code: row.code, reservedSessionId: null, redeemedSessionId: row.redeemedBy }
    },
    restoreAfterDispute: async (sessionId) => {
      const row = rows.find((existing) => existing.sessionId === sessionId && existing.revoked === 'dispute')
      if (!row) return false
      row.revoked = null
      return true
    },
  }
  return { rows, store }
}
const purchase = { sessionId: 'cs_live_voucher_1', email: 'buyer@example.com', name: 'Buyer', amountTotal: 29900, currency: 'chf' }

describe('gift voucher', () => {
  it('costs CHF 299', () => {
    expect(VOUCHER_PRICE_CHF).toBe(299)
  })
  it('uses the new gift voucher price for a one-time checkout', async () => {
    const { voucherCheckoutParams } = await import('@/lib/gift-voucher.server')
    const params = voucherCheckoutParams('https://vibecodeworkshop.ch', 'en')
    expect(params.get('line_items[0][price]')).toBe('price_1UsMlSDg2gRnG3usFPR77gJQ')
    expect(params.get('mode')).toBe('payment')
    expect(params.get('line_items[0][quantity]')).toBe('1')
    expect(params.has('allow_promotion_codes')).toBe(false)
  })
  it('keeps the names and message with the payment so the emailed card link opens filled in', async () => {
    const { voucherCheckoutParams } = await import('@/lib/gift-voucher.server')
    const params = voucherCheckoutParams('https://vibecodeworkshop.ch', 'de', { recipient: ' Anna ', sender: '', message: 'Happy birthday!' })
    expect(params.get('metadata[gift_recipient]')).toBe('Anna')
    expect(params.get('metadata[gift_message]')).toBe('Happy birthday!')
    expect(params.has('metadata[gift_sender]')).toBe(false)
  })
  it('creates exactly one code per paid voucher, even when the payment event repeats', async () => {
    const { rows, store } = memoryStore()
    const first = await issueVoucher(store, purchase)
    const second = await issueVoucher(store, purchase)
    expect(second).toBe(first)
    expect(rows).toHaveLength(1)
    expect(normalizeVoucherCode(first)).toBe(first)
  })
  it('accepts a code however it is typed and rejects anything else', () => {
    const code = generateVoucherCode(new Uint8Array(12))
    expect(code).toBe('VCW-AAAA-AAAA-AAAA')
    expect(normalizeVoucherCode(' vcw aaaa aaaa aaaa ')).toBe(code)
    expect(normalizeVoucherCode('WELCOME10')).toBeNull()
  })
  it('pays for one booking only', async () => {
    const { store } = memoryStore()
    const code = await issueVoucher(store, purchase)
    expect(await redeemVoucher(store, code, 'cs_live_booking_1')).toBe(true)
    expect(await redeemVoucher(store, code, 'cs_live_booking_1')).toBe(true) // repeated event, same booking
    expect(await redeemVoucher(store, code, 'cs_live_booking_2')).toBe(false)
    expect(await redeemVoucher(store, 'VCW-ZZZZ-ZZZZ-ZZZZ', 'cs_live_booking_3')).toBe(false)
  })
  it('cannot book a seat once its payment was refunded or disputed, and works again only after a won dispute', async () => {
    const charge = (type: string, extra = {}) => voucherReversalFromEvent({ type, data: { object: { payment_intent: 'pi_1', ...extra } } })
    expect(charge('charge.refunded')).toEqual({ action: 'revoke', reason: 'refund', paymentIntentId: 'pi_1' })
    expect(charge('charge.dispute.created')).toEqual({ action: 'revoke', reason: 'dispute', paymentIntentId: 'pi_1' })
    expect(charge('charge.dispute.closed', { status: 'won' })?.action).toBe('restore')
    expect(charge('charge.dispute.closed', { status: 'lost' })).toBeNull()
    expect(charge('charge.succeeded')).toBeNull()

    const { store } = memoryStore()
    const code = await issueVoucher(store, purchase)
    expect(await applyVoucherReversal(store, 'cs_live_other_app', { action: 'revoke', reason: 'refund' })).toBeNull()
    await applyVoucherReversal(store, purchase.sessionId, { action: 'revoke', reason: 'dispute' })
    expect(await redeemVoucher(store, code, 'cs_live_booking_1')).toBe(false)
    await applyVoucherReversal(store, purchase.sessionId, { action: 'restore', reason: 'dispute' })
    expect(await redeemVoucher(store, code, 'cs_live_booking_1')).toBe(true)

    const refunded = memoryStore()
    const refundedCode = await issueVoucher(refunded.store, purchase)
    await applyVoucherReversal(refunded.store, purchase.sessionId, { action: 'revoke', reason: 'refund' })
    expect(await applyVoucherReversal(refunded.store, purchase.sessionId, { action: 'restore', reason: 'dispute' })).toBeNull()
    expect(await redeemVoucher(refunded.store, refundedCode, 'cs_live_booking_1')).toBe(false)
  })
  it('books a single fully covered seat that no other code can change', async () => {
    const { redemptionCheckoutParams, voucherCheckoutParams, VOUCHER_COUPON_ID, TICKET_PRICE_ID } = await import('@/lib/gift-voucher.server')
    const params = redemptionCheckoutParams('https://vibecodeworkshop.ch', 'en', 'VCW-AAAA-AAAA-AAAA', 1)
    expect(params.get('line_items[0][price]')).toBe(TICKET_PRICE_ID)
    expect(params.get('line_items[0][quantity]')).toBe('1')
    expect(params.get('discounts[0][coupon]')).toBe(VOUCHER_COUPON_ID)
    expect(params.get('metadata[voucher_code]')).toBe('VCW-AAAA-AAAA-AAAA')
    expect([...params.keys()].some((key) => key.includes('adjustable_quantity') || key === 'allow_promotion_codes')).toBe(false)
    expect(voucherCheckoutParams('https://vibecodeworkshop.ch', 'en').get('metadata[kind]')).toBe('gift_voucher')
  })
  it('sends buyers back only to this site after checkout', async () => {
    const { safeOrigin } = await import('@/lib/gift-voucher.server')
    const site = 'https://vibecodeworkshop.ch'
    expect(safeOrigin('https://www.vibecodeworkshop.ch')).toBe('https://www.vibecodeworkshop.ch')
    expect(safeOrigin('https://vcw-58rocks.lovable.app')).toBe('https://vcw-58rocks.lovable.app')
    expect(safeOrigin('https://id-preview--409521c4-d1ea-444d-a669-86945b8f9acc.lovable.app'))
      .toBe('https://id-preview--409521c4-d1ea-444d-a669-86945b8f9acc.lovable.app')
    for (const origin of ['http://localhost:3000', 'https://localhost', 'http://127.0.0.1:8080', 'https://someone-else.lovable.app',
      'https://vibecodeworkshop.ch.evil.example', 'http://vibecodeworkshop.ch', 'https://vibecodeworkshop.ch:8443', 'not a url', null]) {
      expect(safeOrigin(origin)).toBe(site)
    }
  })
  it('opens a paid voucher only for the paying browser or the emailed link, not for the payment reference alone', async () => {
    const { mayOpenVoucher, newVoucherAccessKey, isVoucherAccessKey, voucherCheckoutParams } = await import('@/lib/gift-voucher.server')
    const key = newVoucherAccessKey()
    expect(isVoucherAccessKey(key)).toBe(true)
    expect(newVoucherAccessKey()).not.toBe(key)
    expect(voucherCheckoutParams('https://vibecodeworkshop.ch', 'en', {}, key).get('metadata[access_key]')).toBe(key)
    const metadata = { access_key: key }
    expect(mayOpenVoucher(metadata, [])).toBe(false)
    expect(mayOpenVoucher(metadata, [newVoucherAccessKey()])).toBe(false)
    expect(mayOpenVoucher(metadata, [newVoucherAccessKey(), key])).toBe(true)
    expect(mayOpenVoucher({}, [])).toBe(true) // bought before keys existed
  })
  it('emails the code to the buyer and notifies Reto and Remy once per purchase', async () => {
    const send = vi.fn().mockResolvedValue({ sent: true })
    const data = { sessionId: purchase.sessionId, email: 'buyer@example.com', name: 'Buyer', amount: '299.00', code: 'VCW-AAAA-AAAA-AAAA', redeemUrl: 'r', cardUrl: 'c' }
    await dispatchVoucherEmails(data, send)
    await dispatchVoucherEmails(data, send)
    expect(send.mock.calls.slice(0, 3).map((call) => call[1])).toEqual(['buyer@example.com', 'rlaemmler@gmail.com', 'remy.blaettler@gmail.com'])
    expect(send.mock.calls[0]?.[2].templateData.code).toBe('VCW-AAAA-AAAA-AAAA')
    const keys = send.mock.calls.map((call) => call[2].idempotencyKey)
    expect(new Set(keys).size).toBe(3)
  })
})
