import { useSyncExternalStore } from 'react'
import { defaultAccount, emptyProviderApplication } from './auth'
import type { Account, Address, Message, ProviderApplication, Review, StoredUser, TransportRequest } from '../types'

type UserData = {
  addresses: Address[]
  requests: TransportRequest[]
  reviews: Review[]
}

type State = {
  users: StoredUser[]
  sessionUserId: string | null
  guest: UserData & { account: Account }
  byUser: Record<string, UserData>
}

const KEY = 'shipped:v2'
const KEY_LEGACY = 'shipped:v1'

const guestAccount = (): Account => defaultAccount('', 'privat')

const initial: State = {
  users: [],
  sessionUserId: null,
  guest: { account: guestAccount(), addresses: [], requests: [], reviews: [] },
  byUser: {},
}

function migrateV1(): Partial<State> | null {
  try {
    const raw = localStorage.getItem(KEY_LEGACY)
    if (!raw) return null
    const old = JSON.parse(raw) as {
      account?: Account
      addresses?: Address[]
      requests?: TransportRequest[]
      reviews?: Review[]
    }
    return {
      guest: {
        account: old.account ?? guestAccount(),
        addresses: old.addresses ?? [],
        requests: old.requests ?? [],
        reviews: old.reviews ?? [],
      },
    }
  } catch {
    return null
  }
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...initial, ...JSON.parse(raw) }
  } catch {
    /* ignore */
  }
  const migrated = migrateV1()
  return migrated ? { ...initial, ...migrated } : initial
}

let state = load()
const listeners = new Set<() => void>()

function persist() {
  localStorage.setItem(KEY, JSON.stringify(state))
}

function set(fn: (s: State) => State) {
  state = fn(state)
  persist()
  listeners.forEach((l) => l())
}

export function useStore() {
  const s = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
  return { ...s, ...activeSlice(s) }
}

export function useSessionUser(): StoredUser | null {
  const { sessionUserId, users } = useStore()
  return users.find((u) => u.id === sessionUserId) ?? null
}

function userData(s: State, userId: string | null): UserData {
  if (!userId) return { addresses: s.guest.addresses, requests: s.guest.requests, reviews: s.guest.reviews }
  return s.byUser[userId] ?? { addresses: [], requests: [], reviews: [] }
}

function activeSlice(s: State) {
  const user = s.users.find((u) => u.id === s.sessionUserId)
  const data = userData(s, s.sessionUserId)
  const account = user?.account ?? s.guest.account
  return {
    sessionUser: user ?? null,
    isLoggedIn: Boolean(s.sessionUserId),
    account,
    addresses: data.addresses,
    requests: data.requests,
    reviews: data.reviews,
    providerApplication: user?.role === 'anbieter' ? user.provider : undefined,
  }
}

export const uid = () => Math.random().toString(36).slice(2, 10)

const REPLIES = [
  'Vielen Dank für Ihre Anfrage! Der Termin passt bei uns. Gibt es an der Abholadresse eine Laderampe oder muss per Hebebühne/Kran verladen werden?',
  'Danke für die Info. Wir haben das notiert und reservieren den Platz für Sie. Sie erhalten am Vortag ein Zeitfenster per SMS.',
  'Alles klar, das ist kein Problem. Melden Sie sich gerne jederzeit, falls sich noch etwas ändert.',
]

function simulateReply(requestId: string) {
  const data = userData(state, state.sessionUserId)
  const req = data.requests.find((r) => r.id === requestId)
  if (!req) return
  const n = req.messages.filter((m) => m.from === 'provider').length
  setTimeout(() => addMessage(requestId, { from: 'provider', text: REPLIES[Math.min(n, REPLIES.length - 1)] }), 2200)
}

function patchActiveData(patch: Partial<UserData> & { account?: Account }) {
  set((s) => {
    if (!s.sessionUserId) {
      return {
        ...s,
        guest: {
          ...s.guest,
          ...patch,
          account: patch.account ?? s.guest.account,
        },
      }
    }
    const cur = s.byUser[s.sessionUserId] ?? { addresses: [], requests: [], reviews: [] }
    const nextData = { ...cur, ...patch }
    const users = patch.account
      ? s.users.map((u) => (u.id === s.sessionUserId ? { ...u, account: patch.account! } : u))
      : s.users
    return { ...s, users, byUser: { ...s.byUser, [s.sessionUserId]: nextData } }
  })
}

export const actions = {
  register(input: {
    email: string
    password: string
    role: StoredUser['role']
    account?: Partial<Account>
    provider?: ProviderApplication
  }): { ok: true } | { ok: false; error: string } {
    const email = input.email.trim().toLowerCase()
    if (state.users.some((u) => u.email === email)) return { ok: false, error: 'Diese E-Mail ist bereits registriert.' }
    const id = uid()
    const account: Account = {
      ...defaultAccount(email, input.role === 'anbieter' ? 'unternehmen' : 'privat'),
      ...input.account,
      email,
    }
    const user: StoredUser = {
      id,
      email,
      password: input.password,
      role: input.role,
      account,
      provider: input.role === 'anbieter' ? { ...emptyProviderApplication(), ...input.provider } : undefined,
    }
    set((s) => {
      const guest = s.guest
      return {
        ...s,
        users: [...s.users, user],
        sessionUserId: id,
        byUser: {
          ...s.byUser,
          [id]: { addresses: guest.addresses, requests: guest.requests, reviews: guest.reviews },
        },
        guest: { account: guestAccount(), addresses: [], requests: [], reviews: [] },
      }
    })
    return { ok: true }
  },

  login(email: string, password: string): { ok: true; role: StoredUser['role'] } | { ok: false; error: string } {
    const e = email.trim().toLowerCase()
    const user = state.users.find((u) => u.email === e)
    if (!user) return { ok: false, error: 'Kein Konto mit dieser E-Mail.' }
    if (user.password !== password) return { ok: false, error: 'Passwort stimmt nicht.' }
    set((s) => ({ ...s, sessionUserId: user.id }))
    return { ok: true, role: user.role }
  },

  logout() {
    set((s) => ({ ...s, sessionUserId: null }))
  },

  updateAccount(patch: Partial<Account>) {
    patchActiveData({ account: { ...activeSlice(state).account, ...patch } })
  },

  updateProvider(patch: Partial<ProviderApplication>) {
    const id = state.sessionUserId
    if (!id) return
    set((s) => ({
      ...s,
      users: s.users.map((u) =>
        u.id === id && u.provider ? { ...u, provider: { ...u.provider, ...patch } } : u,
      ),
    }))
  },

  submitProviderApplication() {
    const id = state.sessionUserId
    if (!id) return
    set((s) => ({
      ...s,
      users: s.users.map((u) =>
        u.id === id && u.provider
          ? {
              ...u,
              provider: {
                ...u.provider,
                status: 'eingereicht',
                submittedAt: new Date().toISOString(),
              },
              account: {
                ...u.account,
                company: u.provider.companyName,
                name: u.provider.contactName,
                phone: u.provider.phone,
                vatId: u.provider.vatId,
              },
            }
          : u,
      ),
    }))
  },

  addAddress(a: Omit<Address, 'id'>) {
    const address = { ...a, id: uid() }
    const data = userData(state, state.sessionUserId)
    patchActiveData({ addresses: [...data.addresses, address] })
    return address
  },

  removeAddress(id: string) {
    const data = userData(state, state.sessionUserId)
    patchActiveData({ addresses: data.addresses.filter((a) => a.id !== id) })
  },

  createRequest(r: Omit<TransportRequest, 'id' | 'createdAt' | 'status' | 'rated'>) {
    const req: TransportRequest = {
      ...r,
      id: uid(),
      createdAt: new Date().toISOString(),
      status: 'angefragt',
      rated: false,
    }
    const data = userData(state, state.sessionUserId)
    patchActiveData({ requests: [req, ...data.requests] })
    simulateReply(req.id)
    return req
  },

  sendMessage(requestId: string, text: string) {
    addMessage(requestId, { from: 'user', text })
    simulateReply(requestId)
  },

  setStatus(requestId: string, status: TransportRequest['status']) {
    const data = userData(state, state.sessionUserId)
    patchActiveData({
      requests: data.requests.map((r) => (r.id === requestId ? { ...r, status } : r)),
    })
  },

  addReview(requestId: string, review: Omit<Review, 'id'>) {
    const data = userData(state, state.sessionUserId)
    patchActiveData({
      reviews: [{ ...review, id: uid() }, ...data.reviews],
      requests: data.requests.map((r) => (r.id === requestId ? { ...r, rated: true } : r)),
    })
  },
}

function addMessage(requestId: string, m: Omit<Message, 'at'>) {
  const data = userData(state, state.sessionUserId)
  patchActiveData({
    requests: data.requests.map((r) =>
      r.id === requestId ? { ...r, messages: [...r.messages, { ...m, at: new Date().toISOString() }] } : r,
    ),
  })
}