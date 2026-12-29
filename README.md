# Carry Column Register

An independent mathematical study of positional addition in bases 2–16. Reveal every carry as it moves from the least significant digit toward the most significant digit, retaining the final carry rather than truncating the result.

![Original mechanical digit register illustration](site/art/register.svg)

[Open the register](https://brajesh31-dev.github.io/carry-column-register/) · [Model](docs/MODEL.md) · [Sources](docs/PROVENANCE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md)

## Explore the register
Choose a radix and two operands of one to four uppercase digits. Valid alphabet starts at zero and contains exactly the selected number of characters from 0123456789ABCDEF. An operand has no leading zero except zero itself. Changing the radix preserves the raw digit strings and may invalidate them; it does not convert the values to the new radix. The draft trace updates immediately when valid, while the applied trace remains fixed until Apply. Invalid drafts clear their own trace and disable Apply. Undo restores the previous applied base and operands; Reset returns to base10,987+76. All presets remain draft-only until applied.

| Radix | A | B | Result |
|---:|---|---|---|
| 10 | 987 | 76 | 1063 |
| 2 | 1111 | 1 | 10000 |
| 16 | FFFF | FFFF | 1FFFE |
| 8 | 0 | 0 | 0 |
| 12 | AB | 1 | B0 |

The digit table is a native semantic table; most significant column on the left. Rows identify carry in, operand digits, decimal column total, result digit and carry out. Copper highlights carry-one cells and teal the result. Every mathematical operation proceeds right to left. Missing positions are zero. Decimal-equivalent receipts are additional arithmetic context and not a physical measurement. A separate draft trace has the same structure.

## Exact arithmetic
Given base b and digit column x,y with incoming carry c, total t=x+y+c, outgoing carry=floor(t/b), result digit=t mod b. Continue across the longest input and append a final carry column whenever carry remains. With at most four input digits in base16, the maximum sum is 131070 decimal, safely representable as an exact integer. No fixed-width machine word or signed arithmetic is modeled. The independent oracle converts known numeric operands through BigInt and compares the entire result, carry conservation and weighted reconstruction.

```mermaid
flowchart TD
 A[Draft radix and operands] --> B{Valid alphabet and length?}
 B -- No --> C[Applied trace unchanged]
 B -- Yes --> D[Rightmost digit column]
 D --> E[Total, modulo, quotient]
 E --> F{Another column or carry?}
 F -- Yes --> D
 F -- No --> G[Exact result and draft trace]
 G --> H[Apply distinct snapshot]
 H --> I[Undo or reset]
```

## Run and verify
Serve static site directory over HTTP; runtime has no dependencies. Node24 npm test covers all two-digit-or-shorter operand pairs in all 15 radices (243847 cases), four-digit extremes, unequal lengths, retained carries, invalid syntax and transaction state. Hosted browser checks actual digit rows and place columns, retained carry, base change invalidation, draft isolation, Apply/Undo, keyboard/touch, narrow viewports and custom404. Actual hosted and independent public verification is recorded below.

## Scope and sources
University of Illinois [positional number addition lesson](https://courses.grainger.illinois.edu/cs340/sp2024/text/binary.html) supplies general arithmetic context only; no copied exercises, diagrams or prose. Original specimen inputs and register illustration are independently authored. NASA Space Apps Create Your Own Challenge is broad independent educational inspiration, not official entry or affiliation. No device operation, programming/security testing, real measurements, private data, uploads, storage, external runtime or audio.

See [security](SECURITY.md), [contributing](CONTRIBUTING.md), [support](SUPPORT.md) and [notice](NOTICE.md). Public source availability does not grant a distribution license.

## Verified results · 29 December 2026

- [Pages run 52504660897](https://github.com/brajesh31-dev/carry-column-register/actions/runs/52504660897): all three Node suites passed, including independent BigInt on all 243,847 ordered operand pairs; real Chromium browser matrix, artifact upload and deployment succeeded. Separate verification of the exact published model checked 1,947,666 assertions across the same exhaustive bounded pairs, 608,055 actual carry columns and 15 four-digit maximum sums, with independent native integer representation, carry conservation and weighted reconstruction.
- [CodeQL run 52504660853](https://github.com/brajesh31-dev/carry-column-register/actions/runs/52504660853): JavaScript/TypeScript and Actions successfully uploaded; actual scan logs report 4/4 JavaScript, 2/2 Actions and 1/1 HTML files; Actions invocation separately reports 2/2.
- Independent [live register](https://brajesh31-dev.github.io/carry-column-register/): default 987+76=1063, six real rows and four digits, carry-in 1,1,1,0 and carry-out 0,1,1,1. Draft binary 1111+1=10000 preserved applied decimal until Apply, then five visible columns and retained extra carry. Hex FFFF+FFFF=1FFFE (65535+65535=131070) five columns, result 1,F,F,F,E, exact total cells 1,31,31,31,30. Changing base to 2 retained raw hex and disabled Apply; Undo restored binary; base12 AB+1=B0 decimal131+1=132; zero base8 valid, digit8 invalid and blocked; Reset restored decimal. Observed desktop width did not exceed viewport.
- Repository main only, zero open PRs/issues. Actual Malware, Dependabot, Code scanning and Secret scanning lists displayed zero open findings at inspection. Time-bounded evidence, not a guarantee of perfect security. No distribution license or registry claim.
