# TransactionPort & ClockPort

## Transactions

- Multi-write atomic work: inject `TRANSACTION_PORT`, call **one** `tx.run(...)` in the orchestrating service.
- Nested `run` joins the active ALS tx — do not open a second `$transaction`.
- Never call `prisma.$transaction` from a business service (only `PrismaTransactionAdapter`).
- Prisma persistence must use `getTx() ?? this.prisma` (e.g. `private db()`). Bare `this.prisma.*` inside `run` writes **outside** the transaction.
- No HTTP, mail, storage, or long awaits inside `run`.

## Clock

- Business time via `ClockPort.now()` (`CLOCK_PORT`).
- Do not use `new Date()` in rules that need freezeable time in tests — use `FakeClock` in specs.
