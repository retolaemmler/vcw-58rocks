import * as React from 'npm:react@18.3.1'
import { Html, Head, Preview, Body, Container, Section, Heading, Text, Button } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props { name?: string; email?: string; amount?: string; code?: string; redeemUrl?: string; cardUrl?: string }
const colors = { white: '#ffffff', teal: 'hsl(174, 72%, 40%)', muted: 'hsl(210, 20%, 97%)', ink: 'hsl(220, 20%, 10%)' }
const preview = { name: 'Reto', email: 'buyer@example.com', amount: '250.00', code: 'VCW-ABCD-EFGH-JKLM',
  redeemUrl: 'https://vibecodeworkshop.ch/en/redeem?code=VCW-ABCD-EFGH-JKLM', cardUrl: 'https://vibecodeworkshop.ch/en/voucher' }

const BuyerEmail = ({ name = 'there', amount = '250.00', code = '', redeemUrl, cardUrl }: Props) => (
  <Html><Head /><Preview>Your Vibe Code Workshop gift voucher code</Preview>
    <Body style={{ backgroundColor: colors.white, fontFamily: 'Inter, Arial, sans-serif', color: colors.ink }}>
      <Container style={{ maxWidth: '600px', padding: '24px' }}>
        <Section style={{ backgroundColor: colors.teal, padding: '30px', borderRadius: '8px', color: colors.white }}>
          <Heading>Vibe Code Workshop</Heading><Text>Gift voucher for an evening workshop</Text>
        </Section>
        <Text>Dear {name} 👋</Text>
        <Text>Thank you for your purchase! Here is the voucher code for one seat at an upcoming Vibe Code Workshop evening session.</Text>
        <Section style={{ backgroundColor: colors.muted, padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <Text style={{ margin: 0 }}>Voucher code</Text>
          <Heading as="h2" style={{ letterSpacing: '2px' }}>{code}</Heading>
          <Text style={{ margin: 0 }}>CHF {amount} paid · valid once</Text>
        </Section>
        {cardUrl && <Button href={cardUrl} style={{ backgroundColor: colors.teal, color: colors.white, padding: '12px 20px', borderRadius: '6px', marginTop: '20px' }}>Print your gift card</Button>}
        <Text>The recipient books their evening at {redeemUrl ?? 'vibecodeworkshop.ch'} by entering this code. Keep the code safe — whoever has it can use it.</Text>
        <Text>Vibe Code Workshop · 58rocks GmbH · Zurich, Switzerland</Text>
      </Container>
    </Body>
  </Html>
)
export const template = {
  component: BuyerEmail,
  subject: '🎁 Your Vibe Code Workshop gift voucher',
  displayName: 'Gift voucher confirmation',
  previewData: preview,
} satisfies TemplateEntry

const NoticeEmail = ({ name = 'N/A', email = 'N/A', amount = '0.00', code = 'N/A' }: Props) => (
  <Html><Head /><Preview>A gift voucher has been purchased</Preview>
    <Body style={{ backgroundColor: colors.white, fontFamily: 'Inter, Arial, sans-serif', color: colors.ink }}>
      <Container style={{ padding: '30px', maxWidth: '600px' }}>
        <Heading style={{ color: colors.teal }}>🎁 New Gift Voucher Sold!</Heading>
        <Text>Name: {name}</Text><Text>Email: {email}</Text>
        <Text>Amount: CHF {amount}</Text><Text>Code: {code}</Text>
        <Text>Vibe Code Workshop</Text>
      </Container>
    </Body>
  </Html>
)
const notice = { component: NoticeEmail, subject: '🎁 New Gift Voucher Sold', previewData: preview }
export const retoTemplate = { ...notice, displayName: 'Gift voucher notification — Reto', to: 'rlaemmler@gmail.com' } satisfies TemplateEntry
export const remyTemplate = { ...notice, displayName: 'Gift voucher notification — Remy', to: 'remy.blaettler@gmail.com' } satisfies TemplateEntry
