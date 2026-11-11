import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { findCity } from '../data/cities'
import { toISODate, today } from '../lib/format'
import { defaultQuery, MATERIALS, queryToParams, UNIT_LABEL } from '../lib/pricing'
import { useStore } from '../lib/store'
import type { Query, Unit } from '../types'
import { CityDatalist } from './ui'

export function SearchForm({ initial, compact }: { initial?: Query; compact?: boolean }) {
  const nav = useNavigate()
  const { addresses } = useStore()
  const [q, setQ] = useState<Query>(initial ?? defaultQuery())
  const [error, setError] = useState('')
  const set = <K extends keyof Query>(k: K, v: Query[K]) => setQ((s) => ({ ...s, [k]: v }))

  function submit(e: FormEvent) {
    e.preventDefault()
    const from = findCity(q.from)
    const to = findCity(q.to)
    if (!from || !to) return setError('Bitte Start und Ziel aus der Liste der Städte im DACH-Raum wählen.')
    if (!(q.amount > 0)) return setError('Bitte eine Menge angeben.')
    setError('')
    nav(`/suche?${queryToParams({ ...q, from: from.name, to: to.name })}`)
  }

  return (
    <form className={`search ${compact ? 'search-compact' : ''}`} onSubmit={submit}>
      <CityDatalist />
      <div className="search-row">
        <label className="field">
          <span>Von</span>
          <input list="cities" placeholder="z. B. Wien" value={q.from} onChange={(e) => set('from', e.target.value)} required />
        </label>
        <button
          type="button"
          className="swap"
          aria-label="Start und Ziel tauschen"
          onClick={() => setQ((s) => ({ ...s, from: s.to, to: s.from }))}
        >
          ⇄
        </button>
        <label className="field">
          <span>Nach</span>
          <input list="cities" placeholder="z. B. Basel" value={q.to} onChange={(e) => set('to', e.target.value)} required />
        </label>
        <label className="field">
          <span>Ankunft bis</span>
          <input type="date" min={toISODate(today())} value={q.date} onChange={(e) => set('date', e.target.value)} required />
        </label>
      </div>
      <div className="search-row">
        <label className="field">
          <span>Was</span>
          <select value={q.material} onChange={(e) => set('material', e.target.value)}>
            {MATERIALS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <div className="field field-amount">
          <span>Menge</span>
          <div className="amount">
            <input
              type="number"
              min="0"
              step="any"
              value={q.amount || ''}
              onChange={(e) => set('amount', Number(e.target.value))}
              aria-label="Menge"
              required
            />
            <select value={q.unit} onChange={(e) => set('unit', e.target.value as Unit)} aria-label="Einheit">
              {(Object.keys(UNIT_LABEL) as Unit[]).map((u) => (
                <option key={u} value={u}>{UNIT_LABEL[u]}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <span>Transport</span>
          <div className="segmented">
            {(['alle', 'lkw', 'bahn'] as const).map((m) => (
              <button type="button" key={m} className={q.mode === m ? 'active' : ''} onClick={() => set('mode', m)}>
                {m === 'alle' ? 'Alle' : m === 'lkw' ? 'LKW' : 'Bahn'}
              </button>
            ))}
          </div>
        </div>
        <button className="btn btn-primary btn-search" type="submit">
          Angebote vergleichen
        </button>
      </div>
      {addresses.length > 0 && (
        <div className="saved-addresses">
          <span className="muted small">Abholadresse:</span>
          {addresses.map((a) => (
            <button type="button" key={a.id} className="chip" onClick={() => set('from', a.city)}>
              {a.label} · {a.city}
            </button>
          ))}
        </div>
      )}
      {error && <p className="form-error">{error}</p>}
    </form>
  )
}
