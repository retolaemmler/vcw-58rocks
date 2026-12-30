import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

const source = readFileSync('supabase/functions/confirm-order/index.ts', 'utf8')
  .replace(/^import .*;\r?\n/gm, '')
const session = {
  id: 'cs_test_paid', payment_status: 'paid', metadata: { app: 'vibe-code-workshop' },
  customer_details: { email: 'buyer@example.com', name: 'Buyer' }, amount_total: 29900, currency: 'chf',
}
const savedOrder = { id: 'order-1' }

async function confirm(options: { existing?: boolean; paid?: boolean } = {}) {
  const send = vi.fn()
  const insert = vi.fn()
  const client = {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: options.existing ? savedOrder : null, error: null }),
        }),
      }),
      insert,
    }),
    storage: { from: () => ({ createSignedUrl: vi.fn() }) },
  }
  let handler: ((req: Request) => Promise<Response>) | undefined
  const transpiled = await import('typescript').then(ts => ts.transpile(source, { target: ts.ScriptTarget.ES2022 }))
  const run = new Function('createClient', 'sendTemplateEmail', 'CALENDAR_BUCKET', 'CALENDAR_PATH', 'Deno', 'fetch', 'console', transpiled)
  run(() => client, vi.fn(), 'workshop-calendar', 'calendar.ics', {
    env: { get: () => 'configured' },
    serve: (fn: (req: Request) => Promise<Response>) => { handler = fn },
  }, async () => Response.json({ ...session, payment_status: options.paid === false ? 'unpaid' : 'paid' }), { log: vi.fn(), error: vi.fn() })
  if (!handler) throw new Error('Confirmation handler was not registered')
  const response = await handler(new Request('https://example.com/confirm-order', {
    method: 'POST', body: JSON.stringify({ session_id: session.id }),
  }))
  return { response, body: await response.json(), insert, send }
}

describe('browser confirmation never fulfills an order', () => {
  it('reads back the order recorded by the signed webhook', async () => {
    const { response, body, insert } = await confirm({ existing: true })
    expect(insert).not.toHaveBeenCalled()
    expect(response.status).toBe(200)
    expect(body).toMatchObject({
      success: true,
      fulfillment: 'recorded',
      email_delivery: 'pending',
      order: { amount_total: 29900, currency: 'chf' },
    })
  })

  it('reports webhook pending without inserting or emailing while the webhook is delayed', async () => {
    const { response, body, insert } = await confirm()
    expect(insert).not.toHaveBeenCalled()
    expect(response.status).toBe(200)
    expect(body).toMatchObject({
      success: true,
      fulfillment: 'webhook_pending',
      email_delivery: 'pending',
      order: { amount_total: 29900, currency: 'chf' },
    })
  })

  it('never returns the buyer\'s name or email to whoever holds the payment reference', async () => {
    for (const existing of [true, false]) {
      const { body } = await confirm({ existing })
      expect(JSON.stringify(body)).not.toContain('buyer@example.com')
      expect(JSON.stringify(body)).not.toContain('Buyer')
      expect(Object.keys(body.order).sort()).toEqual(['amount_total', 'currency'])
    }
  })

  it('rejects unpaid checkout sessions without saving an order', async () => {
    const { response, insert } = await confirm({ paid: false })
    expect(response.status).toBe(400)
    expect(insert).not.toHaveBeenCalled()
  })

  it('contains no client-triggered ticket delivery path', () => {
    expect(source).not.toContain('sendTicketEmails({')
    expect(source).not.toContain('.from("orders").insert(')
  })
})
