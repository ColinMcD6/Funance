import type { CsvMapping, CsvPreset, CsvPresetId } from '@funance/shared';

/**
 * RBC exports chequing, savings and Visa accounts in one layout (checked against real exports,
 * DECISIONS.md 2026-12-25). The file starts with a BOM, dates come as `4/15/2026` or
 * `04-01-2026` (month first), amounts drop trailing zeros (`-16.9`), purchases are negative on
 * the Visa too, and the file ends with all-comma rows, which are skipped as blank lines.
 * `USD$` is ignored. `Account Number` is the account filter column for multi-account exports;
 * no filter value is set, so a one-account export imports every row.
 */
function rbcMapping(): CsvMapping {
  return {
    encoding: 'utf-8',
    hasHeader: true,
    columns: {
      date: 'Transaction Date',
      description: ['Description 1', 'Description 2'],
      amount: 'CAD$',
      accountFilter: 'Account Number',
    },
    dateFormat: 'M/d/yyyy',
    amountSign: 'negative_is_outflow',
    skipZeroAmount: false,
  };
}

/**
 * Preset CSV mappings, one per supported bank export (PLAN.md section 2, "CSV mapping").
 * An account copies a preset's mapping at creation and may then edit it.
 */
export const csvPresets: readonly CsvPreset[] = [
  {
    id: 'tangerine-chequing',
    label: 'Tangerine chequing',
    institution: 'tangerine',
    type: 'chequing',
    mapping: {
      encoding: 'utf-8',
      hasHeader: true,
      // The Name column is truncated, so the description comes from Memo.
      columns: { date: 'Date', description: ['Memo'], amount: 'Amount' },
      dateFormat: 'MM/dd/yyyy',
      amountSign: 'negative_is_outflow',
      // Drops the zero-amount "Posted :" marker lines.
      skipZeroAmount: true,
    },
  },
  {
    id: 'tangerine-mastercard',
    label: 'Tangerine Mastercard',
    institution: 'tangerine',
    type: 'credit_card',
    mapping: {
      encoding: 'utf-8',
      hasHeader: true,
      columns: {
        date: 'Transaction date',
        description: ['Name'],
        memo: 'Memo',
        amount: 'Amount',
        bankCategory: 'Memo',
      },
      dateFormat: 'MM/dd/yyyy',
      amountSign: 'negative_is_outflow',
      bankCategoryRegex: 'Category: (.+)$',
      skipZeroAmount: false,
    },
  },
  {
    id: 'simplii',
    label: 'Simplii Visa',
    institution: 'simplii',
    type: 'credit_card',
    mapping: {
      encoding: 'utf-8',
      // The header names carry stray spaces; they are trimmed before matching.
      hasHeader: true,
      columns: {
        date: 'Date',
        description: ['Transaction Details'],
        outflow: 'Funds Out',
        inflow: 'Funds In',
      },
      dateFormat: 'MM/dd/yyyy',
      amountSign: 'negative_is_outflow',
      skipZeroAmount: false,
    },
  },
  {
    id: 'walmart-mastercard',
    label: 'Walmart Mastercard',
    institution: 'walmart',
    type: 'credit_card',
    mapping: {
      encoding: 'utf-8',
      hasHeader: true,
      columns: {
        date: 'Date',
        postedDate: 'Posted Date',
        description: ['Merchant Name'],
        amount: 'Amount',
        externalId: 'Reference Number',
        bankCategory: 'Merchant Category',
        ownerHint: 'Name on Card',
      },
      dateFormat: 'yyyy-MM-dd',
      amountSign: 'positive_is_outflow',
      ownerHintMap: {},
      skipZeroAmount: false,
      skipWhen: [{ column: 'Status', notEquals: 'APPROVED' }],
    },
  },
  {
    id: 'rbc-chequing',
    label: 'RBC chequing',
    institution: 'rbc',
    type: 'chequing',
    mapping: rbcMapping(),
  },
  {
    id: 'rbc-savings',
    label: 'RBC savings',
    institution: 'rbc',
    type: 'savings',
    mapping: rbcMapping(),
  },
  {
    id: 'rbc-visa',
    label: 'RBC Visa',
    institution: 'rbc',
    type: 'credit_card',
    mapping: rbcMapping(),
  },
];

/** The preset with this id. Every `CsvPresetId` has one. */
export function getCsvPreset(id: CsvPresetId): CsvPreset {
  const preset = csvPresets.find((p) => p.id === id);
  if (preset === undefined) throw new Error(`Unknown CSV preset: ${id}`);
  return preset;
}
