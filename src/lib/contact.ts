export const PHONE_RAW = '+254118266666'
export const PHONE_PRETTY = '+254 118 266 666'

// Second line — the marketing number, shown alongside the one above
// wherever contact details are listed.
export const PHONE2_RAW = '+254715266666'
export const PHONE2_PRETTY = '+254 715 266 666'

export const EMAIL = 'marketing.ivy-group@rsunproperty.net'

function buildWaLink(number: string, context?: string) {
  const msg = context
    ? `Hello, I'm interested in ${context}. Could you share more details?`
    : 'Hello, I came across The Ivy Group website and would like to know more about your developments.'
  return `https://wa.me/${number}?text=${encodeURIComponent(msg)}`
}

/** WhatsApp deep-link (primary number) with an optional pre-filled context line. */
export function waLink(context?: string) {
  return buildWaLink('254118266666', context)
}

/** WhatsApp deep-link for the second (marketing) number. */
export function waLink2(context?: string) {
  return buildWaLink('254715266666', context)
}
