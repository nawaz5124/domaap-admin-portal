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


// -------------------------------------------------------------------
// Write side — PAY-P2 commit 7
// POST /admin/payments/accounts/        PUT /admin/payments/accounts/{id}/
// GET  /admin/payments/accounts/{id}/test/
// Failures normalised to { success:false, fieldErrors, error } like fundService.
// -------------------------------------------------------------------

function failure(error, fallbackMessage) {
  const fieldErrors = error?.body?.errors || null;   // { external_id: ["..."], is_active: ["..."] }
  const first = fieldErrors ? Object.values(fieldErrors).flat()[0] : null;
  return { success: false, fieldErrors, error: first || error?.message || fallbackMessage };
}

function toApiPayload(form) {
  const payload = {
    label: form.label,
    provider: form.provider,
    is_active: !!form.isActive,
    is_default: !!form.isDefault,
  };
  if (form.accountId && form.accountId.trim()) payload.external_id = form.accountId.trim();
  return payload;
}

export async function createAccount(form) {
  try {
    const r = await api.post('/admin/payments/accounts/', toApiPayload(form));
    return { success: true, data: r.account };
  } catch (error) {
    logger.error('[PAYMENTS] createAccount failed', error.message);
    return failure(error, 'Could not add the account.');
  }
}

export async function updateAccount(id, form) {
  try {
    const r = await api.put(`/admin/payments/accounts/${id}/`, toApiPayload(form));
    return { success: true, data: r.account };
  } catch (error) {
    logger.error('[PAYMENTS] updateAccount failed', error.message);
    return failure(error, 'Could not save the account.');
  }
}

export async function testAccount(id) {
  try {
    const r = await api.get(`/admin/payments/accounts/${id}/test/`);
    return { success: true, data: r };   // { reachable, name, charges_enabled, payouts_enabled } or { reachable:null, detail:'not_supported' }
  } catch (error) {
    logger.error('[PAYMENTS] testAccount failed', error.message);
    return failure(error, 'Could not reach the provider.');
  }
}


export async function getPaymentAccounts() {
  try {
    const r = await api.get('/admin/payments/accounts/');
    return { success: true, data: (r.accounts || []).map((a) => ({
      id: a.id, label: a.label, provider: a.provider, isActive: !!a.is_active, isDefault: !!a.is_default,
    })) };
  } catch (error) {
    logger.error('[PAYMENTS] getPaymentAccounts failed', error.message);
    return { success: false, error: error.message, data: [] };
  }
}