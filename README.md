# cpi-smart-contract

A small Solana program written in Rust that calls **another** Solana program
using a Cross-Program Invocation (CPI).

This is a simple example to learn how one program can invoke a second program
from inside its own code, the same way your code might call a function in
another library.

## What it does

This program does not change any data by itself. Instead, it calls the
[doubling counter program](https://github.com/shaurya35/sol-program-counter)
and lets that program update the counter account.

So the flow is:

```
you  ->  cpi-smart-contract  ->  doubling counter program  ->  counter account
```

The doubling program then does its usual job: if the count is 0 it becomes 1,
otherwise it doubles.

## How it works

The program is given two accounts:

1. The **counter account** that holds the number.
2. The **doubling program** that we want to call.

It then:

1. Builds an instruction that targets the doubling program, passing the counter
   account along.
2. Calls `invoke(...)` to run that instruction. This is the CPI step.
3. The doubling program runs and updates the counter account.

## What is a CPI?

CPI stands for Cross-Program Invocation. It is how one on-chain program calls
another on-chain program in the middle of a transaction. You have already used
this idea from the client side whenever you call the System Program to create an
account. Here we do the same thing, but from inside Rust.

## Project layout

```
cpi-smart-contract/
  src/lib.rs        the program code (the CPI caller)
  Cargo.toml        project settings and dependencies
  tests/index.ts    a test that runs both programs together with LiteSVM
```

## Build

You need Rust and the Solana tool suite installed.

```bash
cargo build-sbf
```

This builds the program into a `.so` file at
`target/deploy/cpi_smart_contract.so`.

## Test

The test uses [LiteSVM](https://github.com/LiteSVM/litesvm) to run both programs
locally, with no validator or network. It needs two compiled programs:

- `double.so` — the doubling counter program
- `cpi.so` — this program

These `.so` files are build artifacts and are not committed to git, so build and
copy them in before running the test:

```bash
# 1. build this program
cargo build-sbf
cp target/deploy/cpi_smart_contract.so tests/cpi.so

# 2. build the doubling program (cloned next to this repo) and copy it in
#    adjust the path if your sol-program-counter lives elsewhere
cp ../sol-program-counter/target/deploy/sol_program_counter.so tests/double.so

# 3. install deps and run
cd tests
bun install
bun test ./index.ts
```

You should see `1 pass`. The test calls this program, which invokes the doubling
program, and then checks that the counter account became `1`.

## Deploy

```bash
solana program deploy ./target/deploy/cpi_smart_contract.so
```

Run this against your chosen cluster, for example a local validator or devnet.
