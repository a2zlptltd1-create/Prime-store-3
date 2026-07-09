// FormSubmit.co integration — sends form data as email to the site owner.
// Uses a native <form method="POST" action="https://formsubmit.co/..."> submitted
// into a hidden iframe. Native form POSTs are NOT subject to CORS, so this works
// from any origin without server-side code (no PHP/Node needed).
//
// The hidden iframe catches FormSubmit's thank-you response so the SPA UI/flow
// is never interrupted by a page redirect.

const FORMSUBMIT_URL = 'https://formsubmit.co/habib@a2zglobal.co'

/** Hidden fields for the checkout / order form. */
export const ORDER_HIDDEN_FIELDS: Record<string, string> = {
  _captcha: 'false',
  _template: 'table',
  _subject: 'New Order from Website',
  _replyto: 'habib@a2zglobal.co',
}

/** Hidden fields for the contact form (same settings, different subject). */
export const CONTACT_HIDDEN_FIELDS: Record<string, string> = {
  _captcha: 'false',
  _template: 'table',
  _subject: 'New Contact Message from Website',
  _replyto: 'habib@a2zglobal.co',
}

/**
 * Submit `fields` to FormSubmit.co via a native form POST into a hidden iframe.
 *
 * A real <form> element is created with:
 *   action = "https://formsubmit.co/habib@a2zglobal.co"
 *   method = "POST"
 *   target = <hidden iframe>
 * and one hidden <input> per field (including the _captcha, _template,
 * _subject, _replyto special fields). The form is submitted programmatically
 * and cleaned up afterwards.
 *
 * Note: FormSubmit requires a one-time activation — the FIRST submission to a
 * new endpoint triggers a confirmation email to the owner. Delivery of all
 * subsequent submissions begins after that activation link is clicked.
 */
export function submitToFormSubmit(fields: Record<string, string>): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return

  const iframeName = 'ps-formsubmit-' + Date.now()

  // Hidden iframe to receive FormSubmit's response (keeps SPA on the same page)
  const iframe = document.createElement('iframe')
  iframe.name = iframeName
  iframe.setAttribute('aria-hidden', 'true')
  iframe.setAttribute('tabindex', '-1')
  iframe.title = 'Form submission target'
  iframe.style.cssText =
    'position:fixed;width:0;height:0;border:0;visibility:hidden;left:-9999px;top:0;'
  document.body.appendChild(iframe)

  // Build the form with all fields as hidden inputs
  const form = document.createElement('form')
  form.action = FORMSUBMIT_URL
  form.method = 'POST'
  form.target = iframeName
  form.enctype = 'application/x-www-form-urlencoded'
  form.setAttribute('aria-hidden', 'true')
  form.style.display = 'none'

  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    form.appendChild(input)
  }

  document.body.appendChild(form)

  // Defer the actual submit so it does not interrupt the caller's pending
  // synchronous work (React state updates / toasts / navigation). The form
  // submission is fired on the next tick.
  window.setTimeout(() => {
    try {
      form.submit()
    } catch {
      /* noop — submission is best-effort */
    }
  }, 0)

  // Clean up the form + iframe after the submission has been sent.
  window.setTimeout(() => {
    try { form.remove() } catch { /* noop */ }
    try { iframe.remove() } catch { /* noop */ }
  }, 12000)
}
