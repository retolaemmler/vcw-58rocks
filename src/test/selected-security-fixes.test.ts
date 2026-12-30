import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { isValidEmail } from '@/lib/email-format'

const slides = readFileSync('src/lib/zugerberg-slides-data.functions.ts', 'utf8')
const testimonials = readFileSync('src/lib/generate-testimonial.functions.ts', 'utf8')
const waitlist = readFileSync('src/lib/update-waitlist-dates.functions.ts', 'utf8')
const juneSurvey = readFileSync('src/pages/MasterclassJune30Survey.tsx', 'utf8')

describe('selected public endpoint protections', () => {
  it('returns aggregate slide counts without raw rows or free-text ideas', () => {
    expect(slides).toContain('JSON.stringify({ summary })')
    expect(slides).not.toContain('JSON.stringify({ rows:')
    expect(slides).not.toContain('app_idea_description')
    expect(slides).not.toContain('participant_name')
  })

  it('never selects stored participant details for testimonial generation', () => {
    expect(testimonials).not.toContain('.from("orders")')
    expect(testimonials).not.toContain('.from("survey_responses")')
    expect(testimonials).not.toContain('.ilike("customer_email"')
    expect(testimonials).not.toContain('.ilike("email"')
    expect(testimonials).toContain('typeof appBuilt === "string"')
  })

  it('does not reveal or modify existing newsletter signups', () => {
    expect(waitlist).not.toContain('.update(')
    expect(waitlist).not.toContain('.select(')
    expect(waitlist).toContain('error: "Lookup unavailable"')
    expect(waitlist).toContain('insertError.code !== "23505"')
  })

  it('shows workshop survey statistics to signed-in admins only', () => {
    const adminCheck = slides.indexOf('admin_allowed_emails')
    expect(adminCheck).toBeGreaterThan(-1)
    expect(slides).toContain('auth.getUser()')
    expect(adminCheck).toBeLessThan(slides.indexOf('.from("survey_responses")'))
  })

  it('checks waitlist emails quickly, however long or oddly shaped the input is', () => {
    expect(isValidEmail('anna@example.com')).toBe(true)
    for (const bad of ['', 'anna', 'anna@', '@example.com', 'anna@example', 'a@@b.c', 'an na@example.com', 'anna@example.', `a@${'b'.repeat(400)}.com`]) {
      expect(isValidEmail(bad)).toBe(false)
    }
    const started = performance.now()
    expect(isValidEmail(`a@${'.'.repeat(200_000)}@`)).toBe(false)
    expect(performance.now() - started).toBeLessThan(50)
    expect(waitlist).not.toContain('[^\\s@]+@')
  })

  it('lets only feedback links generate testimonials', () => {
    expect(testimonials).toContain('.includes("feedback")')
  })

  it('requires a query token for the June survey with no built-in fallback', () => {
    expect(juneSurvey).not.toContain('DEFAULT_TOKEN')
    expect(juneSurvey).not.toContain('june30-masterclass-prep')
    expect(juneSurvey).toContain('searchParams.get("token") || ""')
  })
})
