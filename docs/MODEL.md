# Positional column arithmetic

Base integer2–16. Operand strings are canonical uppercase digits 0–9,A–F; each length1–4 and value below b⁴; leading zero only valid for the sole digit zero. Every digit must be less than the radix. No signs, separators or fractional parts. When base changes, raw strings remain unchanged, and may be invalid. No automatic conversion.

The model enumerates right-to-left positions, zero filling missing operands. For input carry cin, total=x+y+cin, digit=total%b, cout=floor(total/b). Every outgoing carry becomes the next incoming carry. The loop continues until all operand positions and any remaining carry are consumed. Carry can only be0 or1 for two nonnegative base-b digits. Results are emitted most significant first, no truncation. The table is rendered in most-significant-first visual columns with place indexes and actual row values; total uses decimal labels. Decimal equivalents are evaluated via positional fold, no time/device dependence.

All arithmetic is exact in ordinary integers given the small range. Tests independently use BigInt representation conversion and weighted reconstruction, plus per-column carry equation and final carry zero. Applied and draft snapshots are distinct; valid changes only enter bounded history32; Undo restores previous snapshot and draft, Reset clears. Nothing persists.
