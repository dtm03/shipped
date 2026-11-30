import type { Account, ProviderApplication, StoredUser, UserRole } from '../types'

export function displayName(u: StoredUser) {
  if (u.role === 'anbieter') return u.provider?.companyName || u.account.company || 'Anbieter'
  if (u.account.type === 'unternehmen' && u.account.company) return u.account.company
  return u.account.name || u.email.split('@')[0]
}

export function defaultAccount(email: string, type: Account['type'] = 'privat'): Account {
  return { type, name: '', company: '', vatId: '', email, phone: '' }
}

export function emptyProviderApplication(): ProviderApplication {
  return {
    companyName: '',
    city: '',
    country: 'DE',
    contactName: '',
    phone: '',
    vatId: '',
    modes: ['lkw'],
    beiladung: false,
    maxTons: 24,
    specialties: ['Sonstiges'],
    description: '',
    status: 'entwurf',
  }
}

export function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export function validatePassword(pw: string) {
  return pw.length >= 6
}

export function roleLabel(role: UserRole) {
  return role === 'anbieter' ? 'Spedition / Anbieter' : 'Kunde'
}