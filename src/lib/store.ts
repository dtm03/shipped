import { useSyncExternalStore } from 'react'
import type { Account, Address, Message, Review, TransportRequest } from '../types'

type State = {
  account: Account
  addresses: Address[]
  requests: TransportRequest[]
  reviews: Review[]
}

const KEY = 'shipped:v1'

const initial: State = {
  account: { type: 'privat', name: '', company: '', vatId: '', email: '', phone: '' },
  addresses: [],
  requests: [],
  reviews: [],
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...initial, ...JSON.parse(raw) } : initial
  } catch {
    return initial
  }
}

let state = load()
const listeners = new Set<() => void>()

function set(fn: (s: State) => State) {
  state = fn(state)
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach((l) => l())
}

export function useStore() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}

export const uid = () => Math.random().toString(36).slice(2, 10)

const REPLIES = [
  'Vielen Dank für Ihre Anfrage! Der Termin passt bei uns. Gibt es an der Abholadresse eine Laderampe oder muss per Hebebühne/Kran verladen werden?',
  'Danke für die Info. Wir haben das notiert und reservieren den Platz für Sie. Sie erhalten am Vortag ein Zeitfenster per SMS.',
  'Alles klar, das ist kein Problem. Melden Sie sich gerne jederzeit, falls sich noch etwas ändert.',
]

function simulateReply(requestId: string) {
  const req = state.requests.find((r) => r.id === requestId)
  if (!req) return
  const n = req.messages.filter((m) => m.from === 'provider').length
  setTimeout(() => addMessage(requestId, { from: 'provider', text: REPLIES[Math.min(n, REPLIES.length - 1)] }), 2200)
}

export const actions = {
  updateAccount(patch: Partial<Account>) {
    set((s) => ({ ...s, account: { ...s.account, ...patch } }))
  },
  addAddress(a: Omit<Address, 'id'>) {
    const address = { ...a, id: uid() }
    set((s) => ({ ...s, addresses: [...s.addresses, address] }))
    return address
  },
  removeAddress(id: string) {
    set((s) => ({ ...s, addresses: s.addresses.filter((a) => a.id !== id) }))
  },
  createRequest(r: Omit<TransportRequest, 'id' | 'createdAt' | 'status' | 'rated'>) {
    const req: TransportRequest = { ...r, id: uid(), createdAt: new Date().toISOString(), status: 'angefragt', rated: false }
    set((s) => ({ ...s, requests: [req, ...s.requests] }))
    simulateReply(req.id)
    return req
  },
  sendMessage(requestId: string, text: string) {
    addMessage(requestId, { from: 'user', text })
    simulateReply(requestId)
  },
  setStatus(requestId: string, status: TransportRequest['status']) {
    set((s) => ({ ...s, requests: s.requests.map((r) => (r.id === requestId ? { ...r, status } : r)) }))
  },
  addReview(requestId: string, review: Omit<Review, 'id'>) {
    set((s) => ({
      ...s,
      reviews: [{ ...review, id: uid() }, ...s.reviews],
      requests: s.requests.map((r) => (r.id === requestId ? { ...r, rated: true } : r)),
    }))
  },
}

function addMessage(requestId: string, m: Omit<Message, 'at'>) {
  set((s) => ({
    ...s,
    requests: s.requests.map((r) =>
      r.id === requestId ? { ...r, messages: [...r.messages, { ...m, at: new Date().toISOString() }] } : r,
    ),
  }))
}
