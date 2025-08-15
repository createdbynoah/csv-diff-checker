# CSV Diff Strategies Guide

## Overview

This document explains the different strategies for comparing CSV files and how to handle various scenarios when diffing similar files.

## Key Concepts

### 1. Row Matching Strategies

#### A. Single Column Sorting (Basic)

- Uses one column as the primary sort key
- Simple but may miss matches if rows have different sort orders
- Best for: Files with unique identifiers in one column

#### B. Composite Key Matching (Advanced)

- Combines multiple columns to create a unique identifier
- More robust for complex datasets
- Best for: Files without single unique identifiers

#### C. Multi-Column Sorting

- Sorts by multiple columns in priority order
- Ensures consistent ordering for comparison
- Best for: Files with hierarchical data structures

### 2. Data Normalization Options

#### Case Sensitivity

- **Case Sensitive**: "Apple" ≠ "apple"
- **Case Insensitive**: "Apple" = "apple"
- Use case insensitive for text data that may have inconsistent casing

#### Whitespace Handling

- **Trim Whitespace**: Removes leading/trailing spaces before comparison
- **Preserve Whitespace**: Exact string matching
- Recommended: Always trim whitespace to avoid false differences

#### Blank Row Filtering

- **Ignore Blank Rows**: Removes completely empty rows from comparison (default: enabled)
- **Include Blank Rows**: Preserves all rows including empty ones
- Blank rows are those where all values are null, undefined, or empty strings

### 3. Column Management

#### Key Columns

- Primary columns used for row identification and matching
- Should contain unique or mostly unique values
- Examples: ID, SKU, Email, Phone Number

#### Ignore Columns

- Columns to skip during comparison
- Useful for timestamps, auto-generated fields, or irrelevant data
- Examples: created_at, updated_at, internal_id

#### Sort Columns

- Columns used to establish consistent row ordering
- Can be different from key columns
- Order matters - first column has highest priority

## Best Practices by Use Case

### 1. Customer Data

**Scenario**: Comparing customer lists from different systems

```
Key Columns: email, phone
Sort Columns: last_name, first_name, email
Ignore Columns: created_date, last_login
Options: Case insensitive, Trim whitespace
```

### 2. Product Catalogs

**Scenario**: Comparing product inventories

```
Key Columns: sku, product_id
Sort Columns: category, brand, sku
Ignore Columns: last_updated, stock_count
Options: Case insensitive, Trim whitespace
```

### 3. Financial Records

**Scenario**: Comparing transaction logs

```
Key Columns: transaction_id, account_number, date
Sort Columns: date, account_number, amount
Ignore Columns: processed_at, batch_id
Options: Case sensitive, Trim whitespace
```

### 4. Geographic Data

**Scenario**: Comparing address databases

```
Key Columns: address, zip_code
Sort Columns: state, city, street_address
Ignore Columns: geocoded_at, accuracy_score
Options: Case insensitive, Trim whitespace
```

## Algorithm Explanation

### Step 1: Data Preparation

1. Load both CSV files
2. Validate column structure compatibility
3. Apply normalization (case, whitespace)

### Step 2: Key Generation

1. Create composite keys from key columns
2. Handle missing/null values in keys
3. Generate fallback keys if needed

### Step 3: Sorting

1. Sort both datasets using sort columns
2. Apply multiple column sorting with priority
3. Handle mixed data types (numeric vs text)

### Step 4: Comparison

1. Create hash maps for efficient lookup
2. Compare rows with matching keys
3. Identify added, removed, and modified rows
4. Track specific field changes for modified rows

### Step 5: Result Generation

1. Generate structured diff results
2. Maintain sort order in output
3. Provide detailed change information

## Advanced Features

### Auto-Suggestion

The system automatically suggests the best key columns based on:

- **Uniqueness ratio**: Higher unique value percentage
- **Common patterns**: Columns named "id", "key", "code", etc.
- **Data format**: Numeric IDs or alphanumeric codes

### Performance Optimization

- **Hash-based lookup**: O(1) row matching instead of O(n²)
- **Efficient sorting**: Multi-column sort with single pass
- **Memory management**: Streaming for large files (future enhancement)

### Error Handling

- **Column mismatch**: Graceful handling of different schemas
- **Data type conflicts**: Automatic string conversion
- **Missing values**: Null-safe comparisons

## Troubleshooting Common Issues

### 1. "No differences found" but files are different

**Cause**: Incorrect key column selection
**Solution**: Try different key columns or use multi-column keys

### 2. Too many false positives

**Cause**: Case sensitivity or whitespace issues
**Solution**: Enable case insensitive and trim whitespace options

### 3. Rows not matching properly

**Cause**: Inconsistent data formatting
**Solution**: Clean data before comparison or use more flexible matching

### 4. Performance issues with large files

**Cause**: Inefficient sorting or comparison
**Solution**: Optimize key column selection, consider data sampling

## Future Enhancements

1. **Fuzzy matching**: Handle typos and variations
2. **Column mapping**: Map different column names between files
3. **Custom comparison functions**: User-defined comparison logic
4. **Export options**: Save diff results to various formats
5. **Streaming support**: Handle very large files efficiently
6. **Visual diff**: Side-by-side comparison view
