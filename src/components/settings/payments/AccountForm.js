// ===================================================================
// 💳 AccountForm — inline Add / Edit for a connected account
// ===================================================================
// Location: src/components/settings/AccountForm.js
// Created:  1 December 2026 — PAY-P0 (dummy: local state only)
//
// Rules will live in the API (Step 2). For now the form validates
// locally, fakes "Test connection", and hands the row back to the page.
// No Delete control — accounts are turned off, never removed.
// ===================================================================

import { useState } from 'react';
import { createAccount, updateAccount, testAccount } from '@/services/paymentService';

// API error keys → form field names
const FIELD_MAP = { external_id: 'accountId', is_active: 'isActive', is_default: 'isDefault', label: 'label', provider: 'provider' };

const PROVIDERS = [
  { value: 'stripe',     label: 'Stripe (connected account)', idHint: 'acct_…  From the Stripe dashboard: Settings → Connect → the account’s ID.' },
  { value: 'gocardless', label: 'GoCardless (Direct Debit)',  idHint: 'OR…  The creditor ID from the GoCardless dashboard.' },
  { value: 'sumup',      label: 'SumUp (in-person)',          idHint: 'The merchant code from the SumUp dashboard.' },
];
const LABEL_MAX = 60;

const s = {
  wrap: { padding: '24px', backgroundColor: '#f8fafc', borderBottom: '1px solid #e5e7eb' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px 24px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 },
  full: { gridColumn: '1 / -1' },
  labelRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' },
  label: { fontSize: '13px', fontWeight: '600', color: '#1e3a5f' },
  req: { color: '#dc2626' },
  count: { fontSize: '12px', color: '#9ca3af' },
  input: (bad) => ({
    fontSize: '14px', color: '#111827', padding: '10px 12px', borderRadius: '10px',
    border: `1px solid ${bad ? '#dc2626' : '#e5e7eb'}`, backgroundColor: 'white',
    outline: 'none', width: '100%', boxSizing: 'border-box',
  }),
  help: { fontSize: '12px', color: '#6b7280', margin: 0 },
  error: { fontSize: '12px', color: '#dc2626', margin: 0, fontWeight: '500' },
  testRow: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' },
  testOk: { fontSize: '13px', color: '#166534', fontWeight: '600' },
  testBad: { fontSize: '13px', color: '#dc2626', fontWeight: '600' },
  toggleCard: (tint) => ({ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '14px 16px', backgroundColor: tint || 'white' }),
  toggleRow: { display: 'flex', alignItems: 'center', gap: '12px' },
  switch: (on, disabled) => ({
    width: '44px', height: '24px', borderRadius: '12px', border: 'none', padding: 0, position: 'relative',
    cursor: disabled ? 'not-allowed' : 'pointer', backgroundColor: on ? '#166534' : '#d1d5db',
    opacity: disabled ? 0.5 : 1, flexShrink: 0,
  }),
  knob: (on) => ({
    position: 'absolute', top: '3px', left: on ? '23px' : '3px', width: '18px', height: '18px',
    borderRadius: '50%', backgroundColor: 'white', transition: 'left 120ms',
  }),
  toggleLabel: { fontSize: '14px', fontWeight: '600', color: '#1e3a5f' },
  note: { fontSize: '13px', color: '#374151', backgroundColor: '#f3f4f6', padding: '10px 14px', borderRadius: '10px', marginTop: '18px' },
  footer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', marginTop: '22px', flexWrap: 'wrap' },
  meta: { fontSize: '12px', color: '#9ca3af' },
  actions: { display: 'flex', gap: '10px', marginLeft: 'auto' },
  primary: (off) => ({ fontSize: '13px', fontWeight: '600', color: 'white', backgroundColor: '#1e3a5f', border: 'none', borderRadius: '10px', padding: '10px 18px', cursor: off ? 'not-allowed' : 'pointer', opacity: off ? 0.45 : 1 }),
  secondary: { fontSize: '13px', fontWeight: '600', color: '#1e3a5f', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '10px 16px', cursor: 'pointer' },
  danger: { fontSize: '13px', fontWeight: '600', color: 'white', backgroundColor: '#b45309', border: 'none', borderRadius: '10px', padding: '10px 18px', cursor: 'pointer' },
  confirm: { marginTop: '22px', padding: '18px 20px', borderRadius: '12px', backgroundColor: '#fffbeb', border: '1px solid #fde68a' },
  confirmTitle: { fontSize: '15px', fontWeight: '700', color: '#92400e', margin: '0 0 8px 0' },
  confirmText: { fontSize: '13px', color: '#78350f', margin: '0 0 6px 0' },
};

function mask(id) {
  const v = (id || '').trim();
  if (v.length <= 8) return v;
  return `${v.slice(0, 4)}••••••${v.slice(-4)}`;
}

export default function AccountForm({ mode, account = null, otherDefaultExists = false, onSaved, onCancel }) {
  const isEdit = mode === 'edit';
  const [form, setForm] = useState({
    label: account?.label || '',
    provider: account?.provider || 'stripe',
    accountId: account?.accountId || '',
    isActive: account ? !!account.isActive : false,
    isDefault: account ? !!account.isDefault : false,
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [tested, setTested] = useState(null);   // null | 'ok' | 'bad'
  const [confirmOff, setConfirmOff] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testNote, setTestNote] = useState('');
  const [formError, setFormError] = useState('');

  const provider = PROVIDERS.find((p) => p.value === form.provider);
  const fundCount = account?.funds?.length || 0;
  const isTheDefault = isEdit && account.isDefault;
  const lockedOff = isEdit && (isTheDefault || fundCount > 0) && account.isActive;   // can't turn off
  const providerLocked = isEdit && fundCount > 0;

  const update = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); if (k === 'accountId' || k === 'provider') setTested(null); };

  const testConnection = async () => {
    if (isEdit && !form.accountId.trim()) {
      // Existing row: ask the server to reach the provider with the stored id.
      setTesting(true);
      const r = await testAccount(account.id);
      setTesting(false);
      const d = r.data || {};
      if (!r.success) { setTested('bad'); setTestNote(r.error); return; }
      if (d.reachable === null) { setTested('ok'); setTestNote('Saved — live check not available for this provider yet.'); return; }
      const ok = !!d.reachable;
      setTested(ok ? 'ok' : 'bad');
      setTestNote(ok ? `Reached ${d.name || provider.label.split(' ')[0]} · charges ${d.charges_enabled ? 'on' : 'off'}, payouts ${d.payouts_enabled ? 'on' : 'off'}` : 'Provider could not find this account.');
      return;
    }
    // New id typed: format check now; the server verifies on save and the list shows live status.
    const id = form.accountId.trim();
    const ok = form.provider === 'stripe' ? id.startsWith('acct_') && id.length > 8 : id.length >= 4;
    setTested(ok ? 'ok' : 'bad');
    setTestNote(ok ? 'Looks right — verified with the provider when you save.' : (form.provider === 'stripe' ? 'Stripe account ids start with acct_' : 'Check the id and try again.'));
    if (!ok) setErrors((e) => ({ ...e, accountId: 'Check the account ID.' }));
  };

  const validate = () => {
    const e = {};
    if (!form.label.trim()) e.label = 'Give the account a label.';
    if (form.label.length > LABEL_MAX) e.label = `Keep it under ${LABEL_MAX} characters.`;
    if (!isEdit && !form.accountId.trim()) e.accountId = 'The account ID is required.';
    if (form.isActive && !isEdit && tested !== 'ok') e.accountId = 'Test the connection before switching the account on.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const turningOff = isEdit && account.isActive && !form.isActive;

  const save = async () => {
    if (!validate()) return;
    if (turningOff && !confirmOff) { setConfirmOff(true); return; }
    setSaving(true);
    setFormError('');
    const payload = { ...form, label: form.label.trim() };
    const r = isEdit ? await updateAccount(account.id, payload) : await createAccount(payload);
    setSaving(false);
    if (!r.success) {
      if (r.fieldErrors) {
        const mapped = {};
        Object.entries(r.fieldErrors).forEach(([k, msgs]) => { mapped[FIELD_MAP[k] || k] = [].concat(msgs)[0]; });
        setErrors((e) => ({ ...e, ...mapped }));
        if (mapped.non_field_errors) setFormError(mapped.non_field_errors);
      } else {
        setFormError(r.error);
      }
      setConfirmOff(false);
      return;
    }
    onSaved(r.data, mode);
  };

  return (
    <div style={s.wrap}>
      <div className="settings-one-column" style={s.grid}>
        <div style={s.field}>
          <div style={s.labelRow}>
            <span style={s.label}>Label <span style={s.req}>*</span></span>
            <span style={s.count}>{form.label.length}/{LABEL_MAX}</span>
          </div>
          <input style={s.input(errors.label)} value={form.label} maxLength={LABEL_MAX} onChange={(e) => update('label', e.target.value)} placeholder="e.g. Zakat account" />
          {errors.label ? <p style={s.error}>{errors.label}</p> : <p style={s.help}>How trustees see it in lists.</p>}
        </div>

        <div style={s.field}>
          <span style={s.label}>Provider <span style={s.req}>*</span></span>
          <select style={s.input(false)} value={form.provider} disabled={providerLocked} onChange={(e) => update('provider', e.target.value)}>
            {PROVIDERS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
          <p style={s.help}>{providerLocked ? 'Locked — funds already route here.' : 'Locked once a fund routes here.'}</p>
        </div>

        <div style={s.field}>
          <span style={s.label}>Account ID <span style={s.req}>*</span></span>
          <input style={{ ...s.input(errors.accountId), fontFamily: 'monospace' }} value={form.accountId} onChange={(e) => update('accountId', e.target.value)} placeholder={provider.value === 'stripe' ? 'acct_…' : ''} />
          {errors.accountId ? <p style={s.error}>{errors.accountId}</p> : <p style={s.help}>{provider.idHint} Shown masked everywhere else.</p>}
        </div>

        <div style={s.field}>
          <span style={s.label}>Connection check</span>
          <div style={s.testRow}>
            <button type="button" style={s.secondary} onClick={testConnection} disabled={testing || (!isEdit && !form.accountId.trim())}>{testing ? 'Checking…' : 'Test connection'}</button>
            {testing && <span style={s.help}>Checking…</span>}
            {!testing && tested === 'ok' && <span style={s.testOk}>✓ {testNote || 'OK'}</span>}
            {!testing && tested === 'bad' && <span style={s.testBad}>✗ {testNote || 'Not found'}</span>}
          </div>
          <p style={s.help}>Required before an account can be switched on.</p>
        </div>

        <div style={s.toggleCard()}>
          <div style={s.toggleRow}>
            <button type="button" role="switch" aria-checked={form.isActive} disabled={lockedOff} style={s.switch(form.isActive, lockedOff)} onClick={() => update('isActive', !form.isActive)}>
              <span style={s.knob(form.isActive)} />
            </button>
            <span style={s.toggleLabel}>Active</span>
          </div>
          <p style={{ ...s.help, marginTop: '8px' }}>
            {lockedOff
              ? (isTheDefault ? 'This is the default account — pick another default before turning it off.' : `${fundCount} active fund${fundCount > 1 ? 's' : ''} pay${fundCount > 1 ? '' : 's'} into this account. Move them first.`)
              : 'Inactive accounts cannot be chosen for a fund. Existing donations are untouched.'}
          </p>
        </div>

        <div style={s.toggleCard(form.isDefault ? '#fffbeb' : 'white')}>
          <div style={s.toggleRow}>
            <button type="button" role="switch" aria-checked={form.isDefault} disabled={isTheDefault || !form.isActive} style={s.switch(form.isDefault, isTheDefault || !form.isActive)} onClick={() => update('isDefault', !form.isDefault)}>
              <span style={s.knob(form.isDefault)} />
            </button>
            <span style={s.toggleLabel}>Default account</span>
          </div>
          <p style={{ ...s.help, marginTop: '8px' }}>
            {isTheDefault ? 'This is the default. Pick another account as default to change it.'
              : !form.isActive ? 'Only an active account can be the default.'
              : otherDefaultExists ? 'Turning this on moves the default here.'
              : 'Receives any fund with no account set.'}
          </p>
        </div>
      </div>

      {isEdit && fundCount > 0 && (
        <div style={s.note}><b>{fundCount} fund{fundCount > 1 ? 's' : ''}</b> route here: {account.funds.join(', ')}.</div>
      )}

      {confirmOff ? (
        <div style={s.confirm}>
          <p style={s.confirmTitle}>Turn off {account.label}?</p>
          <p style={s.confirmText}>No fund points here. Donors will no longer be offered it. You can switch it back on any time.</p>
          <div style={s.actions}>
            <button type="button" style={s.secondary} onClick={() => setConfirmOff(false)}>Keep it on</button>
            <button type="button" style={s.danger} onClick={save}>Turn off</button>
          </div>
        </div>
      ) : (
        <div style={s.footer}>
          <span style={s.meta}>{isEdit ? 'PUT /api/admin/payments/accounts/{id}/ · Trustee only' : 'POST /api/admin/payments/accounts/ · Trustee only'}</span>
          <div style={s.actions}>
            {formError && <span style={s.error}>{formError}</span>}
            <button type="button" style={s.secondary} onClick={onCancel} disabled={saving}>Cancel</button>
            <button type="button" style={s.primary(saving)} onClick={save} disabled={saving}>{saving ? 'Saving…' : (isEdit ? 'Save changes' : 'Save account')}</button>
          </div>
        </div>
      )}
    </div>
  );
}