import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { fmtDay, fmtEUR, parseDate } from '../lib/format'
import { describeLoad, type Offer } from '../lib/pricing'
import { actions, useStore } from '../lib/store'
import type { AddressInput, Provider, Query } from '../types'
import { CityDatalist, ProviderMark } from './ui'

type Props = { provider: Provider; offer?: Offer; query?: Query; onClose: () => void }

function AddressFields({ value, onChange }: { value: AddressInput; onChange: (v: AddressInput) => void }) {
  return (
    <div className="address-fields">
      <label className="field">
        <span>Straße &amp; Hausnummer</span>
        <input value={value.street} onChange={(e) => onChange({ ...value, street: e.target.value })} required />
      </label>
      <label className="field field-zip">
        <span>PLZ</span>
        <input value={value.zip} onChange={(e) => onChange({ ...value, zip: e.target.value })} required />
      </label>
      <label className="field">
        <span>Ort</span>
        <input list="cities" value={value.city} onChange={(e) => onChange({ ...value, city: e.target.value })} required />
      </label>
    </div>
  )
}

export function ContactModal({ provider, offer, query, onClose }: Props) {
  const { account, addresses } = useStore()
  const matching = addresses.find((a) => query && a.city === query.from)
  const [pickupId, setPickupId] = useState(matching?.id ?? (query ? 'new' : addresses[0]?.id ?? 'new'))
  const [pickup, setPickup] = useState<AddressInput>({ street: '', zip: '', city: query?.from ?? '' })
  const [saveLabel, setSaveLabel] = useState('')
  const [delivery, setDelivery] = useState<AddressInput>({ street: '', zip: '', city: query?.to ?? '' })
  const [name, setName] = useState(account.type === 'unternehmen' && account.company ? account.company : account.name)
  const [email, setEmail] = useState(account.email)
  const [cargo, setCargo] = useState('')
  const [message, setMessage] = useState(
    offer
      ? `Guten Tag,\n\nich interessiere mich für Ihr Angebot (${offer.kind}, ${fmtEUR(offer.price)}). Können Sie den Transport wie angegeben durchführen?\n\nViele Grüße`
      : 'Guten Tag,\n\nich hätte gerne ein Angebot für folgenden Transport:\n\n',
  )
  const [sentId, setSentId] = useState<string | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  function submit(e: FormEvent) {
    e.preventDefault()
    let pickupAddress: AddressInput = pickup
    const saved = addresses.find((a) => a.id === pickupId)
    if (saved) pickupAddress = saved
    else if (saveLabel.trim()) actions.addAddress({ ...pickup, label: saveLabel.trim() })

    if (!account.name && !account.company) actions.updateAccount(account.type === 'unternehmen' ? { company: name } : { name })
    if (!account.email) actions.updateAccount({ email })

    const summary = query
      ? `${describeLoad(query)} · Ankunft bis ${fmtDay(parseDate(query.date))}`
      : cargo || 'Individuelle Anfrage'
    const req = actions.createRequest({
      providerId: provider.id,
      pickup: { street: pickupAddress.street, zip: pickupAddress.zip, city: pickupAddress.city },
      delivery,
      summary,
      offerLabel: offer ? `${offer.mode === 'bahn' ? 'Bahn' : 'LKW'} · ${offer.kind} · ${offer.vehicle}` : undefined,
      price: offer?.price,
      messages: [{ from: 'user', text: message.trim(), at: new Date().toISOString() }],
    })
    setSentId(req.id)
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="contact-title">
        <button className="modal-close" onClick={onClose} aria-label="Schließen">×</button>
        <CityDatalist />

        {sentId ? (
          <div className="sent">
            <div className="sent-icon">✓</div>
            <h2>Anfrage gesendet</h2>
            <p className="muted">
              {provider.name} antwortet üblicherweise in {provider.responseTime.replace('<', 'unter')} – den Verlauf findest du in deinem Profil.
            </p>
            <div className="row gap">
              <Link to="/profil?tab=anfragen" className="btn btn-primary" onClick={onClose}>Zu meinen Anfragen</Link>
              <button className="btn" onClick={onClose}>Weiter vergleichen</button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="modal-head">
              <ProviderMark p={provider} size={40} />
              <div>
                <h2 id="contact-title">Anfrage an {provider.name}</h2>
                {offer && query ? (
                  <p className="muted small">
                    {query.from} → {query.to} · {describeLoad(query)} · {fmtEUR(offer.price)}
                  </p>
                ) : (
                  <p className="muted small">Antwortzeit {provider.responseTime}</p>
                )}
              </div>
            </div>

            <fieldset>
              <legend>Abholadresse</legend>
              {addresses.length > 0 && (
                <div className="address-choices">
                  {addresses.map((a) => (
                    <label key={a.id} className={`choice ${pickupId === a.id ? 'active' : ''}`}>
                      <input type="radio" name="pickup" checked={pickupId === a.id} onChange={() => setPickupId(a.id)} />
                      <strong>{a.label}</strong>
                      <span className="muted small">{a.street}, {a.zip} {a.city}</span>
                    </label>
                  ))}
                  <label className={`choice ${pickupId === 'new' ? 'active' : ''}`}>
                    <input type="radio" name="pickup" checked={pickupId === 'new'} onChange={() => setPickupId('new')} />
                    <strong>Neue Adresse</strong>
                  </label>
                </div>
              )}
              {pickupId === 'new' && (
                <>
                  <AddressFields value={pickup} onChange={setPickup} />
                  <label className="field">
                    <span>Im Profil speichern als (optional)</span>
                    <input placeholder="z. B. Lager Graz, Zuhause" value={saveLabel} onChange={(e) => setSaveLabel(e.target.value)} />
                  </label>
                </>
              )}
            </fieldset>

            <fieldset>
              <legend>Lieferadresse</legend>
              <AddressFields value={delivery} onChange={setDelivery} />
            </fieldset>

            <fieldset>
              <legend>Kontakt &amp; Nachricht</legend>
              <div className="grid-2">
                <label className="field">
                  <span>{account.type === 'unternehmen' ? 'Firma / Name' : 'Name'}</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} required />
                </label>
                <label className="field">
                  <span>E-Mail</span>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </label>
              </div>
              {!query && (
                <label className="field">
                  <span>Was, wie viel, bis wann?</span>
                  <input placeholder="z. B. 2 t Schnittholz bis 20.11." value={cargo} onChange={(e) => setCargo(e.target.value)} required />
                </label>
              )}
              <label className="field">
                <span>Nachricht</span>
                <textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} required />
              </label>
            </fieldset>

            <div className="modal-foot">
              <p className="muted small">Unverbindlich. Details klärst du direkt mit dem Anbieter.</p>
              <button className="btn btn-primary" type="submit">Anfrage senden</button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
