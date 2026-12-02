// ===================================================================
// 💳 Payment Service — Admin Portal
// ===================================================================
// Location: src/services/paymentService.js
// Created:  2 December 2026 — PAY-P1 (read-only config)
//
// GET /admin/payments/config/ → { platform, accounts[], fees, source }
// api.js base URL already includes /api. No memo — Settings must be fresh.
// ===================================================================

import api from './api';
import logger from '@/utils/logger';

const PROVIDER_LABEL = { stripe: 'Stripe', gocardless: 'GoCardless', sumup: 'SumUp' };
const FUND_LABEL = { zakat: 'Zakat', sadaqah: 'Sadaqah', lillah: 'Lillah' };

function stripeStatus(s) {
  if (!s || s.reachable === false) return 'Status unavailable';
  if (s.charges_enabled && s.payouts_enabled) return 'Charges · Payouts on';
  if (s.charges_enabled) return 'Charges on · Payouts off';
  return 'Not enabled';
}

export function mapApiAccount(row) {
  return {
    id: row.id ?? null,
    label: row.label,
    provider: row.provider,
    providerLabel: PROVIDER_LABEL[row.provider] || row.provider,
    accountId: '',                       // never sent by the API
    accountIdMasked: row.account_id_masked,
    stripeName: row.stripe?.name || '',
    status: stripeStatus(row.stripe),
    statusOk: !!(row.stripe?.reachable && row.stripe?.charges_enabled && row.stripe?.payouts_enabled),
    funds: (row.funds || []).map((c) => FUND_LABEL[c] || c),
    isDefault: !!row.is_default,
    isActive: !!row.is_active,
  };
}

export async function getPaymentConfig() {
  try {
    const r = await api.get('/admin/payments/config/');
    return {
      success: true,
      source: r.source || 'env',
      data: {
        platform: {
          mode: r.platform.mode,
          secretKeyMasked: r.platform.secret_key_masked,
          webhookConfigured: !!r.platform.webhook_configured,
          environment: r.platform.environment,
        },
        accounts: (r.accounts || []).map(mapApiAccount),
        fees: {
          offerCoverFees: !!r.fees.offer_cover_fees,
          platformFeePercent: Number(r.fees.platform_fee_percent ?? 0),
          stripeFeePercent: Number(r.fees.stripe_fee_percent ?? 0),
          stripeFixedPence: Number(r.fees.stripe_fixed_pence ?? 0),
          wording: r.fees.wording || '',
        },
      },
    };
  } catch (error) {
    logger.error('[PAYMENTS] getPaymentConfig failed', error.message);
    return { success: false, error: error.message };
  }
}