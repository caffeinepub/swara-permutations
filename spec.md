# Swara Permutation Explorer

## Current State
New project, no existing code.

## Requested Changes (Diff)

### Add
- A frontend app that generates and displays all permutations of the 7 swaras: Sa, Re, Ga, Ma, Pa, Dha, Ni
- Tabs for note lengths: 3, 4, 5, 6, 7
- Display permutations in a clean grid layout
- Search/filter to find specific sequences
- Pagination or virtual scroll to handle large counts (up to 5040 items)
- Count display per tab

### Modify
N/A

### Remove
N/A

## Implementation Plan
- Pure frontend app, no backend needed
- Compute permutations client-side using a recursive algorithm
- Tabs: 3-note (210), 4-note (840), 5-note (2520), 6-note (5040), 7-note (5040)
- Paginate results (e.g. 100 per page) to keep DOM manageable
- Search input to filter displayed permutations
- Minimalist design: white bg, clean sans-serif, subtle borders
