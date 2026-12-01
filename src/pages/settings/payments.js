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

import { useRouter } from 'next/router';

// ── DUMMY DATA (replaced by the API in Step 1) ───────────────────
const DUMMY = {
  platform: {
    mode: 'TEST',
    secretKeyMasked: 'sk_test_••••••••4f2a',
    webhookConfigured: true,
    environment: 'Test',
  },
  accounts: [
    { id: 1, label: 'Zakat account',   provider: 'stripe',     accountIdMasked: 'acct_••••••Q7Zk', status: 'Charges · Payouts on', funds: ['Zakat'],                              isDefault: false, isActive: true  },
    { id: 2, label: 'Sadaqah account', provider: 'stripe',     accountIdMasked: 'acct_••••••M2Rp', status: 'Charges · Payouts on', funds: ['Sadaqah', 'Lillah', 'Water Wells'], isDefault: true,  isActive: true  },
    { id: 3, label: 'Direct Debit',    provider: 'gocardless', accountIdMasked: 'OR••••••9X',      status: 'Not tested',           funds: [],                                   isDefault: false, isActive: false },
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
  const { platform, accounts, fees } = DUMMY;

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

      <div style={styles.warn}>
        🧪 Dummy data — this page is not connected to the server yet.
      </div>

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
          <button style={{ ...styles.addBtn, ...styles.disabled }} disabled>
            + Add account
          </button>
        </div>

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
          <div key={a.id} style={styles.row(a.isActive)}>
            <p style={styles.name}>{a.label}</p>
            <span><span style={styles.badge('#eef2ff', '#3730a3')}>{PROVIDER_LABEL[a.provider] || a.provider}</span></span>
            <span><span style={styles.code}>{a.accountIdMasked}</span></span>
            <span style={a.status === 'Not tested' ? styles.muted : styles.ok}>{a.status}</span>
            <span style={styles.muted}>{a.funds.length ? `${a.funds.length} · ${a.funds.join(', ')}` : '0'}</span>
            <span>{a.isDefault ? <span style={styles.badge('#fef3c7', '#92400e')}>Default</span> : <span style={styles.muted}>—</span>}</span>
            <span>
              <span style={a.isActive ? styles.badge('#f0fdf4', '#166534') : styles.badge('#f3f4f6', '#6b7280')}>
                {a.isActive ? '● Active' : '○ Inactive'}
              </span>
            </span>
            <span style={{ textAlign: 'right' }}>
              <button style={{ ...styles.editBtn, ...styles.disabled }} disabled>Edit</button>
            </span>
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
          <button style={{ ...styles.addBtn, ...styles.disabled }} disabled>
            Save
          </button>
        </div>
        <div style={styles.tiles3}>
          <div style={styles.tile}>
            <p style={styles.tileKey}>Offer “cover the fees”</p>
            <p style={styles.tileVal(fees.offerCoverFees ? '#166534' : '#6b7280')}>{fees.offerCoverFees ? 'On' : 'Off'}</p>
          </div>
          <div style={styles.tile}>
            <p style={styles.tileKey}>Platform fee</p>
            <p style={styles.tileVal()}>{fees.platformFeePercent.toFixed(1)} % per donation</p>
          </div>
          <div style={styles.tile}>
            <p style={styles.tileKey}>Wording on the form</p>
            <p style={styles.tileVal()}>{fees.wording}</p>
          </div>
        </div>
      </section>
    </>
  );
}