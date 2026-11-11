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
