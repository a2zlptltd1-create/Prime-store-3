'use client'

import * as React from 'react'
import { Mail, Phone, MapPin, Clock, Send, Instagram, Facebook, Twitter, Youtube, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { SectionHeading } from '@/components/section-heading'
import { submitToFormSubmit, CONTACT_HIDDEN_FIELDS } from '@/lib/formsubmit'
import { motion } from 'framer-motion'

export function ContactPage() {
  const [form, setForm] = React.useState({ name: '', email: '', subject: '', message: '' })
  const [sending, setSending] = React.useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) { toast.error('Please fill in all required fields'); return }
    setSending(true)
    try {
      submitToFormSubmit({
        ...CONTACT_HIDDEN_FIELDS,
        'Name': form.name,
        'Email': form.email,
        'Subject': form.subject || '—',
        'Message': form.message,
      })
      toast.success('Message sent!', { description: "We'll get back to you within 24 hours." })
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch {
      toast.error('Could not send message. Please try again later.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div>
      {/* hero */}
      <section className="bg-[#0B0B0B] py-16 text-center text-white lg:py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">
          <div className="flex items-center justify-center gap-2">
            <MessageSquare className="h-4 w-4 text-gold" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">Get in Touch</span>
          </div>
          <h1 className="mt-4 font-display text-5xl font-bold sm:text-6xl">Contact <span className="gold-text-gradient">Us</span></h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-white/80">We'd love to hear from you. Whether it's a question, feedback, or styling advice — our team is here to help.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          {/* form */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <SectionHeading align="left" eyebrow="Send a Message" title={<>Let's <span className="gold-text-gradient">Talk</span></>} />
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Name *</Label>
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className="mt-1" />
                </div>
                <div>
                  <Label>Email *</Label>
                  <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className="mt-1" />
                </div>
              </div>
              <div>
                <Label>Subject</Label>
                <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="How can we help?" className="mt-1" />
              </div>
              <div>
                <Label>Message *</Label>
                <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={5} placeholder="Tell us more..." className="mt-1" />
              </div>
              <Button type="submit" disabled={sending} className="h-12 w-full rounded-full bg-[#0E0E0E] hover:bg-[#1c1c1c]">
                {sending ? 'Sending...' : <><Send className="h-4 w-4" /> Send Message</>}
              </Button>
            </form>
          </motion.div>

          {/* info + map */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { icon: MapPin, title: 'Visit Us', lines: ['12 Gulberg Avenue', 'Lahore, Pakistan'] },
                { icon: Phone, title: 'Call Us', lines: ['+92 300 1234567', '+92 42 111 222 333'] },
                { icon: Mail, title: 'Email Us', lines: ['hello@primestore.com', 'support@primestore.com'] },
                { icon: Clock, title: 'Hours', lines: ['Mon–Sat: 9am–9pm', 'Sun: 11am–6pm'] },
              ].map((c) => (
                <div key={c.title} className="rounded-2xl border border-border bg-background p-5">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-gold/10"><c.icon className="h-5 w-5 text-gold" /></div>
                  <h3 className="mt-3 font-semibold">{c.title}</h3>
                  {c.lines.map((l) => <p key={l} className="text-sm text-muted-foreground">{l}</p>)}
                </div>
              ))}
            </div>

            {/* map */}
            <div className="overflow-hidden rounded-2xl border border-border">
              <iframe
                title="PrimeStore Location"
                src="https://www.openstreetmap.org/export/embed.html?bbox=74.34%2C31.52%2C74.36%2C31.53&layer=mapnik&marker=31.5249%2C74.3489"
                className="h-64 w-full"
                loading="lazy"
              />
            </div>

            {/* socials */}
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold">Follow us:</span>
              {[Instagram, Facebook, Twitter, Youtube].map((Icon, i) => (
                <a key={i} href="#" onClick={(e) => e.preventDefault()} className="grid h-10 w-10 place-items-center rounded-full border border-border transition hover:border-gold hover:text-gold">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
