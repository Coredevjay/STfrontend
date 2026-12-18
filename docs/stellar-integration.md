# Stellar integration

This guide explains how the frontend talks to the SorobanLard Soroban contract, which environment variables control that, and how to run it against a contract you deployed yourself.

The integration lives in two files:

- `src/lib/stellar/contract.ts` builds, simulates, signs, submits, and polls contract calls (`enrollInCourse`, `registerCourseOnChain`).
- `src/lib/stellar/freighter.ts` wraps the [Freighter](https://freighter.app) wallet for connecting, reading the account and network, and signing.

## Environment variables

Copy `.env.example` to `.env.local` and fill in the values. `.env.local` is git-ignored, so keep real values out of commits. Next.js inlines `NEXT_PUBLIC_` variables at build time, so restart `npm run dev` after you change them.

| Variable | Required | What it controls |
|---|---|---|
| `NEXT_PUBLIC_STELLAR_NETWORK` | No (default `testnet`) | Picks the network passphrase. Only the exact value `mainnet` selects the public network. Any other value, including `Mainnet` or `public`, silently uses testnet. |
| `NEXT_PUBLIC_CONTRACT_ID` | Yes, for on-chain actions | The Soroban contract that `invokeContract` calls. It is a contract address: a 56-character strkey that starts with `C`. Without it, contract calls fail before they reach the network. |
| `NEXT_PUBLIC_STELLAR_RPC_URL` | Yes, for on-chain actions | The Soroban RPC endpoint used to simulate, submit, and poll transactions. It has no default in code. The client is created with `allowHttp: true`, so a plain `http://` URL works, for example a local RPC. |
| `NEXT_PUBLIC_USDC_ADDRESS` | Yes, to create priced courses | The token contract passed as `tokenAddress` to `register_course` (see `src/app/dashboard/courses/create/page.tsx`). It must be a token contract on the same network as the contract. |
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the backend API (`src/lib/api/client.ts`). Not used by the Stellar code. Defaults to `http://localhost:3000/api/v1`. |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical URL for SEO metadata (`src/lib/seo.ts`). Defaults to `https://sorobanlard.com`. Not used by the Stellar code. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | No | Stripe publishable key (`src/lib/stripe/client.ts`). When unset, card payments are disabled. Not used by the Stellar code. |
| `NEXT_PUBLIC_PLATFORM_NAME` | No | Listed in `.env.example`, but no code in `src/` reads it at this commit. |
| `NEXT_PUBLIC_TWITTER_HANDLE` | No | Sets the Twitter handle in SEO metadata (`src/lib/seo.ts`). Not used by the Stellar code. See [configuration.md](configuration.md). |

## Network configuration

The network setting must agree in three places:

1. `NEXT_PUBLIC_STELLAR_NETWORK` chooses the passphrase that transactions are built and signed with.
2. The wallet. Freighter must be on the same network, or its signature will not match the transaction.
3. The contract and RPC. `NEXT_PUBLIC_CONTRACT_ID` and `NEXT_PUBLIC_STELLAR_RPC_URL` must point at the same network. A testnet contract ID does not exist on mainnet.

The code only knows two passphrases: `Networks.TESTNET` and `Networks.PUBLIC`. A standalone local network, such as the default Stellar Quickstart standalone network (`Standalone Network ; February 2017`), uses a different passphrase, so its transactions cannot be signed correctly by this code. Local development therefore means a contract deployed to testnet, as described below.

## Freighter wallet integration

All wallet calls go through the helpers in `src/lib/stellar/freighter.ts`. Components and other library code should import from there rather than from `@stellar/freighter-api` directly, so the error handling and the nonce transaction format stay in one place.

| Helper | Use it to | Notes |
|---|---|---|
| `isFreighterInstalled()` | Check whether the extension is available before offering a connect button. | Resolves `false` instead of throwing. |
| `connectFreighter()` | Ask the user to grant this site access, then get the `G...` address. | Calls `requestAccess()` first, then `getPublicKey()`. Errors are not caught, so handle a declined request. |
| `getUserAddress()` | Read the currently selected account without prompting. | Use it after the user has already connected. |
| `getWalletNetwork()` | Read the network Freighter is set to (`TESTNET` or `PUBLIC`). | Compare it with `NEXT_PUBLIC_STELLAR_NETWORK` before building transactions. The current code does not run this check, so a mismatch shows up only as a failed signature. |
| `signTx(xdr, passphrase)` | Sign a built transaction envelope (base64 XDR). | Pass the same passphrase the transaction was built with. `contract.ts` uses this for every contract call. |
| `signNonce(nonce, passphrase)` | Prove wallet ownership without submitting anything. | Builds a `manageData` operation named `sorobanlard_nonce` on a sequence-0 dummy account. The transaction is never submitted, so its sequence number does not matter. The nonce must be 64 bytes or less. |

### Pattern: sign and submit a contract call

`invokeContract` in `src/lib/stellar/contract.ts` shows the usual flow:

1. Build the transaction with `TransactionBuilder` and the network passphrase.
2. Simulate it through the RPC. If the simulation has an error, stop here.
3. Assemble it with the simulation result, then call `signTx(assembled.toXDR(), PASSPHRASE)`.
4. Rebuild the signed XDR as a `Transaction` with the same passphrase and submit it with `sendTransaction`.
5. Poll with `getTransaction` until the status is `SUCCESS`, `FAILED`, or the polling window runs out.

### Pattern: handle wallet errors in the UI

- Show a clear prompt before the wallet opens. The course create and payment pages set a "sign in Freighter" step message for this reason.
- A declined request or a failed signature rejects the promise from `connectFreighter()` or `signTx()`. Catch it and let the user retry. Do not retry automatically, because the user has to approve each prompt.
- A transaction that was submitted but not confirmed may still succeed. Look it up by hash before resubmitting (see Troubleshooting).

### Testing

Unit tests in `src/lib/stellar/freighter.test.ts` mock `@stellar/freighter-api` with `vi.mock`. The tests check the call order in `connectFreighter`, the passphrase forwarded to `signTransaction`, the `signNonce` operation shape, and the 64-byte nonce limit. Run them with `npm test`.

## Local development against a deployed `sorobanlard-contract`

The contract lives in the separate `sorobanlard-contract` repository. This repo does not contain its deployment steps, so follow that repository's README to deploy it to testnet.

1. Deploy `sorobanlard-contract` to testnet and note the contract ID it prints.
2. Create `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

   Then set these values:

   ```bash
   NEXT_PUBLIC_STELLAR_NETWORK=testnet
   NEXT_PUBLIC_STELLAR_RPC_URL=https://soroban-testnet.stellar.org
   NEXT_PUBLIC_CONTRACT_ID=<your deployed contract ID>
   NEXT_PUBLIC_USDC_ADDRESS=<token contract ID on testnet>
   ```

3. In Freighter, switch to Testnet and fund the account with [Friendbot](https://friendbot.stellar.org) (for example `https://friendbot.stellar.org?addr=<your G... address>`).
4. Start the app with `npm run dev` and open http://localhost:3001.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `Simulation: <reason>` | The contract rejected the call. Check that `NEXT_PUBLIC_CONTRACT_ID` is deployed on the network in `NEXT_PUBLIC_STELLAR_NETWORK`. |
| `Transaction not confirmed` | The transaction was still pending after about 40 seconds. Look it up by hash before retrying, because it may have succeeded. |
| `Transaction failed: <hash>` | The transaction was included but failed on-chain. Look up the hash on a Stellar block explorer for the failure reason. |
| The wallet rejects or fails to sign | Freighter is on a different network from `NEXT_PUBLIC_STELLAR_NETWORK`. |
| Contract calls fail immediately | `NEXT_PUBLIC_CONTRACT_ID` or `NEXT_PUBLIC_STELLAR_RPC_URL` is unset or malformed. |
