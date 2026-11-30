export type Mode = 'lkw' | 'bahn'
export type Unit = 'kg' | 't' | 'm3' | 'pal'

export type Query = {
  from: string
  to: string
  date: string
  material: string
  amount: number
  unit: Unit
  mode: 'alle' | Mode
}

export type Ratings = {
  safety: number
  punctuality: number
  communication: number
}

export type Review = Ratings & {
  id: string
  providerId: string
  author: string
  date: string
  text: string
  route: string
}

export type Provider = {
  id: string
  name: string
  initials: string
  country: 'DE' | 'AT' | 'CH'
  city: string
  modes: Mode[]
  beiladung: boolean
  maxTons: number
  priceFactor: number
  specialties: string[]
  founded: number
  fleet: string
  responseTime: string
  insurance: number
  verified: boolean
  color: string
  description: string
  legacy: Ratings & { count: number }
}

export type AddressInput = { street: string; zip: string; city: string }
export type Address = AddressInput & { id: string; label: string }

export type AccountType = 'privat' | 'unternehmen'
export type Account = {
  type: AccountType
  name: string
  company: string
  vatId: string
  email: string
  phone: string
}

export type UserRole = 'kunde' | 'anbieter'

export type ProviderApplicationStatus = 'entwurf' | 'eingereicht' | 'geprüft'

/** Anbieter-Stammdaten (Demo: nur lokal, noch nicht in der öffentlichen Suche). */
export type ProviderApplication = {
  companyName: string
  city: string
  country: 'DE' | 'AT' | 'CH'
  contactName: string
  phone: string
  vatId: string
  modes: Mode[]
  beiladung: boolean
  maxTons: number
  specialties: string[]
  description: string
  status: ProviderApplicationStatus
  submittedAt?: string
}

export type StoredUser = {
  id: string
  email: string
  /** Nur Demo – in Produktion gehört das ins Backend (gehasht). */
  password: string
  role: UserRole
  account: Account
  provider?: ProviderApplication
}

export type Message = { from: 'user' | 'provider'; text: string; at: string }
export type RequestStatus = 'angefragt' | 'gebucht' | 'abgeschlossen'

export type TransportRequest = {
  id: string
  providerId: string
  createdAt: string
  status: RequestStatus
  rated: boolean
  pickup: AddressInput
  delivery: AddressInput
  summary: string
  offerLabel?: string
  price?: number
  messages: Message[]
}
