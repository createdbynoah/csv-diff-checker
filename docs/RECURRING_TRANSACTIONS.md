# Recurring Transaction Handling Guide

## Problem Description

When comparing CSV files with recurring transactions (like monthly subscriptions, repeated purchases, etc.), the standard diff algorithm often incorrectly flags identical transactions as "modified" instead of properly identifying them as "added" or "removed".

## Example Scenario

**File 1 (January transactions):**

```csv
date,description,amount,category
2024-01-05,Netflix Subscription,15.99,Entertainment
2024-01-15,Spotify Premium,9.99,Entertainment
2024-01-25,Netflix Subscription,15.99,Entertainment
```

**File 2 (February transactions):**

```csv
date,description,amount,category
2024-02-05,Netflix Subscription,15.99,Entertainment
2024-02-15,Spotify Premium,12.99,Entertainment
2024-02-25,Netflix Subscription,15.99,Entertainment
2024-02-28,Apple Music,9.99,Entertainment
```

## Issue with Standard Diff

With standard diffing, the system might:

1. Try to match the first Netflix transaction from Jan with the first from Feb
2. Flag it as "modified" because the dates are different
3. Miss that these are actually separate recurring instances

## Solution: Recurring Transaction Strategies

### 1. Count-Based Strategy

**Best for**: Comparing frequencies of recurring transactions

**How it works**:

- Groups transactions by content (excluding dates)
- Compares counts of each group
- Shows net additions/removals

**Example Result**:

- ✅ Netflix Subscription: 2 occurrences in both files (no change)
- 🟨 Spotify Premium: 1 → 1 (but modified, price changed from $9.99 to $12.99)
- ✅ Apple Music: 0 → 1 (added)

### 2. Sequence-Based Strategy

**Best for**: Tracking changes in recurring transaction patterns over time

**How it works**:

- Groups by content, then sorts by date within each group
- Matches 1st occurrence with 1st occurrence, 2nd with 2nd, etc.
- Good for tracking changes in recurring patterns

**Example Result**:

- Netflix #1 (Jan 5 → Feb 5): Date changed
- Spotify #1 (Jan 15 → Feb 15): Date and amount changed
- Netflix #2 (Jan 25 → Feb 25): Date changed
- Apple Music: Added (new recurring subscription)

### 3. Strict Strategy

**Best for**: When every transaction instance should be treated as unique

**How it works**:

- Treats each transaction as completely separate
- Uses traditional diff but with enhanced uniqueness
- Most granular view

## Configuration in UI

1. **Enable recurring transaction detection**: Check the checkbox
2. **Choose strategy**:
   - **Count-based**: Focus on frequency changes
   - **Sequence-based**: Track pattern evolution
   - **Strict**: Traditional detailed comparison
3. **Key columns**: Usually exclude date fields from key matching
4. **Sort columns**: Include date for proper chronological ordering

## When to Use Each Strategy

### Count-Based

- ✅ Budget analysis (did I spend more on subscriptions?)
- ✅ Subscription audits (which services did I add/cancel?)
- ✅ Frequency analysis (how often did this transaction occur?)

### Sequence-Based

- ✅ Tracking price changes in subscriptions
- ✅ Monitoring recurring payment schedules
- ✅ Analyzing transaction timing patterns

### Strict

- ✅ Detailed transaction reconciliation
- ✅ When every transaction matters individually
- ✅ Forensic analysis of all changes

## Pro Tips

1. **Date column handling**: The system automatically excludes date-like columns from content matching
2. **Key column selection**: Choose columns that identify the transaction type (description, merchant, category) but exclude dates
3. **Sort configuration**: Use date as primary sort to maintain chronological order
4. **Ignore columns**: Consider ignoring reference numbers, IDs that change between exports

## Example Configuration for Bank Transactions

```
Key Columns: [description, amount, category]
Sort Columns: [date, description]
Ignore Columns: [transaction_id, export_date]
Recurring Strategy: count
```

This configuration will:

- Group transactions by their essential content
- Show net changes in recurring transaction frequencies
- Maintain chronological ordering in results
- Ignore system-generated fields that aren't relevant for comparison
