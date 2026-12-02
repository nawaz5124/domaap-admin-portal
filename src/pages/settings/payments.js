// ===================================================================
// 💳 Payment Settings
// ===================================================================
// Location: src/pages/settings/payments.js
// Route:    /settings/payments
// Created:  1 December 2026 — PAY-P0: page with DUMMY data only.
//           No API calls yet. Step 1 swaps DUMMY for paymentService.
//
// Styling follows settings/donations.js (16px radius cards).
// ===================================================================

import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AccountForm from '@/components/settings/payments/AccountForm';
import { getPaymentConfig } from '@/services/paymentService';

// ── DUMMY DATA (replaced by the API in Step 1) ───────────────────
const DUMMY = {
  platform: {
    mode: 'TEST',
    secretKeyMasked: 'sk_test_••••••••4f2a',
    webhookConfigured: true,
    environment: 'Test',
  },
  accounts: [
    { id: 1, label: 'Zakat account',   provider: 'stripe',     accountId: 'acct_1AbcZakatQ7Zk',   accountIdMasked: 'acct_••••••Q7Zk', status: 'Charges · Payouts on', funds: ['Zakat'],                              isDefault: false, isActive: true  },
    { id: 2, label: 'Sadaqah account', provider: 'stripe',     accountId: 'acct_1AbcSadaqahM2Rp', accountIdMasked: 'acct_••••••M2Rp', status: 'Charges · Payouts on', funds: ['Sadaqah', 'Lillah', 'Water Wells'], isDefault: true,  isActive: true  },
    { id: 3, label: 'Direct Debit',    provider: 'gocardless', accountId: 'OR0000009X',           accountIdMasked: 'OR••••••9X',      status: 'Not tested',           funds: [],                                   isDefault: false, isActive: false },
  ],
  fees: {
    offerCoverFees: true,
    platformFeePercent: 0.0,
    wording: 'Add 1.5% to cover card fees',
  },
};

const PROVIDER_LABEL = { stripe: 'Stripe', gocardless: 'GoCardless', sumup: 'SumUp' };
const COLUMNS = 'minmax(0, 1.4fr) 110px 150px 170px minmax(0, 1.4fr) 90px 90px 70px';

export default function PaymentSettings() {
  const router = useRouter();
  const [platform, setPlatform] = useState(null);
  const [fees, setFees] = useState({ offerCoverFees: true, platformFeePercent: 0, wording: '' });
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true); setError(null);
    const r = await getPaymentConfig();
    if (r.success) { setPlatform(r.data.platform); setAccounts(r.data.accounts); setFees(r.data.fees); }
    else setError(r.error);
    setIsLoading(false);
  };
  useEffect(() => { load(); }, []);
  const [feesDirty, setFeesDirty] = useState(false);
  const updateFee = (k, v) => { setFees((f) => ({ ...f, [k]: v })); setFeesDirty(true); };
  const saveFees = () => { setFeesDirty(false); setToast('✓ Fee settings saved'); };   // DUMMY — Step 3 calls the API
  const [accounts, setAccounts] = useState([]);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const formOpen = adding || editingId !== null;
  const canEdit = accounts.some((a) => a.id !== null);   // rows have no DB id until Step 2
  const openAdd = () => { setEditingId(null); setAdding(true); };
  const openEdit = (id) => { setAdding(false); setEditingId(id); };
  const closeForm = () => { setAdding(false); setEditingId(null); };

  const handleSaved = (row, mode) => {
    setAccounts((prev) => {
      let next = mode === 'add' ? [...prev, row] : prev.map((a) => (a.id === row.id ? row : a));
      if (row.isDefault) next = next.map((a) => (a.id === row.id ? a : { ...a, isDefault: false }));
      return next;
    });
    closeForm();
    setToast(`✓ ${row.label} ${mode === 'add' ? 'added' : 'updated'}`);
  };

  const styles = {
    header: { marginBottom: '32px' },
    backLink: {
      fontSize: '13px', color: '#6b7280', background: 'none', border: 'none',
      padding: 0, cursor: 'pointer', marginBottom: '12px', display: 'block',
    },
    pageTitle: {
      fontSize: '28px', fontWeight: 'bold', color: '#1e3a5f',
      margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '12px',
    },
    subtitle: { fontSize: '14px', color: '#6b7280', margin: 0 },

    panel: {
      backgroundColor: 'white', borderRadius: '16px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflow: 'hidden', marginBottom: '24px',
    },
    sectionHead: {
      display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
      gap: '16px', padding: '20px 24px', borderBottom: '1px solid #f3f4f6',
    },
    sectionTitle: {
      fontSize: '17px', fontWeight: '600', color: '#1e3a5f', margin: 0,
      display: 'flex', alignItems: 'center', gap: '10px',
    },
    sectionHint: { fontSize: '13px', color: '#6b7280', margin: '4px 0 0 0' },
    pill: (bg, fg) => ({
      fontSize: '10px', fontWeight: '700', letterSpacing: '0.04em', textTransform: 'uppercase',
      color: fg, backgroundColor: bg, padding: '3px 8px', borderRadius: '10px', whiteSpace: 'nowrap',
    }),
    addBtn: {
      fontSize: '13px', fontWeight: '600', color: 'white', backgroundColor: '#1e3a5f',
      border: 'none', borderRadius: '10px', padding: '10px 16px', cursor: 'pointer',
      whiteSpace: 'nowrap', flexShrink: 0,
    },
    disabled: { opacity: 0.45, cursor: 'not-allowed' },

    tiles: { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '16px', padding: '20px 24px' },
    tiles3: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '16px', padding: '20px 24px' },
    tile: { border: '1px solid #e5e7eb', borderRadius: '12px', padding: '14px 16px' },
    tileKey: { fontSize: '11px', fontWeight: '700', letterSpacing: '0.05em', textTransform: 'uppercase', color: '#9ca3af', margin: 0 },
    tileVal: (color) => ({ fontSize: '16px', fontWeight: '600', color: color || '#1e3a5f', margin: '6px 0 0 0' }),
    mono: { fontFamily: 'monospace' },

    tableHead: {
      display: 'grid', gridTemplateColumns: COLUMNS, gap: '12px', alignItems: 'center',
      padding: '10px 24px', fontSize: '11px', fontWeight: '700', letterSpacing: '0.05em',
      textTransform: 'uppercase', color: '#9ca3af', borderBottom: '1px solid #f3f4f6',
    },
    row: (active) => ({
      display: 'grid', gridTemplateColumns: COLUMNS, gap: '12px', alignItems: 'center',
      padding: '16px 24px', borderBottom: '1px solid #f3f4f6', opacity: active ? 1 : 0.55,
    }),
    name: { fontSize: '15px', fontWeight: '600', color: '#1e3a5f', margin: 0 },
    code: {
      fontSize: '12px', fontFamily: 'monospace', color: '#6b7280',
      backgroundColor: '#f3f4f6', padding: '3px 8px', borderRadius: '6px', whiteSpace: 'nowrap',
    },
    badge: (bg, fg) => ({
      display: 'inline-block', padding: '4px 10px', borderRadius: '12px', fontSize: '11px',
      fontWeight: '600', whiteSpace: 'nowrap', backgroundColor: bg, color: fg,
    }),
    muted: { fontSize: '13px', color: '#6b7280' },
    ok: { fontSize: '13px', color: '#166534', fontWeight: '600' },
    editBtn: {
      fontSize: '13px', fontWeight: '600', color: '#1e3a5f', background: 'none',
      border: '1px solid #e5e7eb', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer',
    },
    footNote: { padding: '12px 24px 16px', fontSize: '13px', color: '#6b7280', margin: 0 },
    warn: {
      margin: '0 0 24px', padding: '12px 16px', borderRadius: '12px',
      backgroundColor: '#fef3c7', color: '#92400e', fontSize: '13px',
    },
        toast: {
      position: 'fixed', right: '24px', bottom: '24px', zIndex: 50,
      backgroundColor: '#166534', color: 'white', fontSize: '14px', fontWeight: '600',
      padding: '12px 18px', borderRadius: '12px', boxShadow: '0 6px 20px rgba(0,0,0,0.15)',
    },
    switch: (on) => ({
      width: '44px', height: '24px', borderRadius: '12px', border: 'none', padding: 0, position: 'relative',
      cursor: 'pointer', backgroundColor: on ? '#166534' : '#d1d5db', flexShrink: 0,
    }),
    knob: (on) => ({
      position: 'absolute', top: '3px', left: on ? '23px' : '3px', width: '18px', height: '18px',
      borderRadius: '50%', backgroundColor: 'white', transition: 'left 120ms',
    }),
    input: {
      fontSize: '14px', color: '#111827', padding: '8px 10px', borderRadius: '8px',
      border: '1px solid #e5e7eb', backgroundColor: 'white', outline: 'none', boxSizing: 'border-box',
    },
    help: { fontSize: '12px', color: '#6b7280', margin: '8px 0 0 0' },
        state: { padding: '40px 24px', textAlign: 'center', color: '#6b7280', fontSize: '14px' },
    retryBtn: {
      fontSize: '13px', fontWeight: '600', color: '#1e3a5f', background: 'white',
      border: '1px solid #e5e7eb', borderRadius: '8px', padding: '8px 14px', cursor: 'pointer',
    },
  };
  
  

  return (
    <>
      <div style={styles.header}>
        <button style={styles.backLink} onClick={() => router.push('/settings')}>
          ← Back to Settings
        </button>
        <h1 style={styles.pageTitle}>
          <span>💳</span>
          Payment Settings
        </h1>
        <p style={styles.subtitle}>Where donations are paid into, how they are routed, and who covers the fees.</p>
      </div>
            {isLoading ? (
        <section style={styles.panel}><div style={styles.state}>Loading payment settings…</div></section>
      ) : error ? (
        <section style={styles.panel}><div style={styles.state}>
          <p style={{ color: '#dc2626', margin: '0 0 12px 0' }}>Could not load payment settings.</p>
          <button style={styles.retryBtn} onClick={load}>Try again</button>
        </div></section>
      ) : (
        <>      

      {/* ── Section 1: Platform (always read-only) ────────────────── */}
      <section style={styles.panel}>
        <div style={styles.sectionHead}>
          <div>
            <h2 style={styles.sectionTitle}>Platform</h2>
            <p style={styles.sectionHint}>Managed by the DOMAAP team on the server. Shown here for reference only.</p>
          </div>
          <span style={styles.pill('#f3f4f6', '#4b5563')}>Read-only</span>
        </div>
        <div style={styles.tiles}>
          <div style={styles.tile}>
            <p style={styles.tileKey}>Mode</p>
            <p style={styles.tileVal(platform.mode === 'LIVE' ? '#166534' : '#92400e')}>{platform.mode}</p>
          </div>
          <div style={styles.tile}>
            <p style={styles.tileKey}>Secret key</p>
            <p style={{ ...styles.tileVal(), ...styles.mono }}>{platform.secretKeyMasked}</p>
          </div>
          <div style={styles.tile}>
            <p style={styles.tileKey}>Webhook</p>
            <p style={styles.tileVal(platform.webhookConfigured ? '#166534' : '#dc2626')}>
              {platform.webhookConfigured ? 'Configured' : 'Missing'}
            </p>
          </div>
          <div style={styles.tile}>
            <p style={styles.tileKey}>Environment</p>
            <p style={styles.tileVal()}>{platform.environment}</p>
          </div>
        </div>
      </section>

      {/* ── Section 2: Connected accounts ─────────────────────────── */}
      <section style={styles.panel}>
        <div style={styles.sectionHead}>
          <div>
            <h2 style={styles.sectionTitle}>Connected accounts</h2>
            <p style={styles.sectionHint}>The pots donations are paid into. Funds point at one of these.</p>
          </div>
          <button style={{ ...styles.addBtn, ...(formOpen || !canEdit ? styles.disabled : {}) }} disabled={formOpen || !canEdit} title={!canEdit ? 'Editing arrives in Step 2' : undefined} onClick={openAdd}>
            + Add account
          </button>
        </div>

        {adding && (
          <AccountForm mode="add" otherDefaultExists={accounts.some((a) => a.isDefault)} onSaved={handleSaved} onCancel={closeForm} />
        )}

        <div style={styles.tableHead}>
          <span>Label</span>
          <span>Provider</span>
          <span>Account ID</span>
          <span>Status</span>
          <span>Funds</span>
          <span>Default</span>
          <span>Active</span>
          <span />
        </div>

        {accounts.map((a) => (
          <div key={a.accountIdMasked}>
          <div style={styles.row(a.isActive)}>
            <p style={styles.name}>{a.label}</p>
            <span><span style={styles.badge('#eef2ff', '#3730a3')}>{a.providerLabel}</span></span>
            <span><span style={styles.code}>{a.accountIdMasked}</span></span>
            <span style={a.statusOk ? styles.ok : styles.muted}>{a.status}</span>
            <span style={styles.muted}>{a.funds.length ? `${a.funds.length} · ${a.funds.join(', ')}` : '0'}</span>
            <span>{a.isDefault ? <span style={styles.badge('#fef3c7', '#92400e')}>Default</span> : <span style={styles.muted}>—</span>}</span>
            <span>
              <span style={a.isActive ? styles.badge('#f0fdf4', '#166534') : styles.badge('#f3f4f6', '#6b7280')}>
                {a.isActive ? '● Active' : '○ Inactive'}
              </span>
            </span>
            <span style={{ textAlign: 'right' }}>
              <button style={{ ...styles.editBtn, ...(formOpen || a.id === null ? styles.disabled : {}) }} disabled={formOpen || a.id === null} title={a.id === null ? 'Editing arrives in Step 2' : undefined} onClick={() => openEdit(a.id)}>Edit</button>
            </span>
          </div>
          {editingId !== null && editingId === a.id && (
            <AccountForm mode="edit" account={a} otherDefaultExists={accounts.some((x) => x.isDefault && x.id !== a.id)} onSaved={handleSaved} onCancel={closeForm} />
          )}
          </div>
        ))}

        <p style={styles.footNote}>
          Change which fund pays into which account from Donation Settings. The default account receives any fund with no account set.
        </p>
      </section>

      {/* ── Section 3: Fee settings ───────────────────────────────── */}
      <section style={styles.panel}>
        <div style={styles.sectionHead}>
          <div>
            <h2 style={styles.sectionTitle}>Fee settings</h2>
            <p style={styles.sectionHint}>Changes here show on the public donation form straight away.</p>
          </div>
          <button style={{ ...styles.addBtn, ...(feesDirty ? {} : styles.disabled) }} disabled={!feesDirty} onClick={saveFees}>
            Save
          </button>
        </div>
        <div style={styles.tiles3}>
          <div style={styles.tile}>
            <p style={styles.tileKey}>Offer “cover the fees”</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '10px' }}>
              <button
                type="button" role="switch" aria-checked={fees.offerCoverFees}
                style={styles.switch(fees.offerCoverFees)}
                onClick={() => updateFee('offerCoverFees', !fees.offerCoverFees)}
              >
                <span style={styles.knob(fees.offerCoverFees)} />
              </button>
              <span style={styles.tileVal(fees.offerCoverFees ? '#166534' : '#6b7280')}>{fees.offerCoverFees ? 'On' : 'Off'}</span>
            </div>
            <p style={styles.help}>Donor sees a tick box to add the card fee to their gift.</p>
          </div>
          <div style={styles.tile}>
            <p style={styles.tileKey}>Platform fee</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
              <input
                type="number" min="0" max="10" step="0.1" value={fees.platformFeePercent}
                style={{ ...styles.input, width: '90px' }}
                onChange={(e) => updateFee('platformFeePercent', Number(e.target.value))}
              />
              <span style={styles.muted}>% per donation</span>
            </div>
            <p style={styles.help}>0 = no platform fee is taken.</p>
          </div>
          <div style={styles.tile}>
            <p style={styles.tileKey}>Wording on the form</p>
            <input
              type="text" maxLength={60} value={fees.wording}
              style={{ ...styles.input, marginTop: '8px' }}
              onChange={(e) => updateFee('wording', e.target.value)}
            />
            <p style={styles.help}>{fees.wording.length}/60 characters.</p>
          </div>
        </div>
      </section>
        </>
      )}
    {toast && <div style={styles.toast}>{toast}</div>}
    </>
  );
}