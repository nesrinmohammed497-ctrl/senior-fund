# Senior Fund: A Transparent Committee Money System

A blockchain-based system that lets a student committee collect money and spend it openly. Every contribution and every spending is recorded publicly and cannot be quietly changed, and no single person can spend alone.

**Built by:** Nesrin Mohammed

---

## 1. The Problem

Committees, such as the senior class committee, collect money from many students for jerseys, events, and other costs. Contributors usually cannot check:

- how much was really collected,
- what it was spent on,
- who approved each spending.

Records live in one person's notebook, Excel sheet, or Telegram chat, which can be lost, edited, or disputed. This leads to mistrust and arguments.


## 2. The Solution

Senior Fund records the committee's money on a blockchain (Ethereum Sepolia test network), with rules enforced by a smart contract:

- **Contributions are recorded:** who paid, how much, the payment reference, and the date.
- **Spending needs approval:** a spending request only counts as spent after **3 of 5** committee members approve it.
- **No double approval:** the same member cannot approve a request twice.
- **Everyone can audit:** the balance, history, and approval progress are public.
- **Nothing can be quietly edited:** past records cannot be changed or deleted.

## 3. Why Blockchain?

| Need | How blockchain helps |
|---|---|
| Records must not be secretly changed | Entries on a blockchain cannot be edited afterwards |
| One person should not control the money | The smart contract enforces the 3-of-5 approval rule |
| Contributors should be able to check for themselves | Everyone sees the same public record |

## 4. How It Works

1. A committee member records a contribution (name, amount, payment reference).
2. A committee member creates a spending request (purpose, payee, amount).
3. Other committee members approve it.
4. On the 3rd approval, the request is marked **Approved and spent** and the balance goes down.

## 5. Project Files

| File | Purpose |
|---|---|
| `SeniorFund.sol` | The smart contract (the blockchain part), deployed using Remix |
| `index.html` | The page structure |
| `style.css` | The design |
| `app.js` | Connects the page to the contract using ethers.js and MetaMask |
| `README.md` | This file |

## 6. Live Deployment

- **Network:** Ethereum Sepolia (a test network, so no real money is used)
- **Website:** [link](https://senior-fund.vercel.app/)

## 7. Committee Accounts (Test Accounts)

These are test accounts on the Sepolia test network. They hold only free test money. The addresses are public information and are safe to share.

| Role | Address |
|---|---|
| Committee member 1 (Account 1) | `[0x96Bc743497014d2Aa63046544ECB559410519492]` |
| Committee member 2 (Account 2) | `[0x9d530039f898875434612e0AAF4d2801b1C72B8C]` |
| Committee member 3 (Account 3) | `[0x97CE792fb710f130bfff425A980616942E5Ad75f]` |
| Committee member 4 (Account 4) | `[0x40957b27000A9345CeedeE7c73557a3BbFf0ca12]` |
| Committee member 5 (Account 5) | `[0x97BfB832A51aDc0F5aEBd0ADC884c97aE94dE8b2]` |

Any other wallet can connect as a **Viewer**: it can see all data but cannot record or approve anything.

## 8. How to Run It

**Requirements:** Google Chrome (or Brave/Edge) with the [MetaMask](https://metamask.io) extension, set to the **Sepolia** network.

1. Download or clone this folder.
2. Open `app.js` and check that `CONTRACT_ADDRESS` on the first line matches the contract address in Section 6.
3. Open `index.html`:
   - Use **Live Server** in VS Code (recommended), **or**
   - double-click the file, after turning on **Allow access to file URLs** for MetaMask in `chrome://extensions`.
4. Click **Connect Wallet** and approve in MetaMask.
5. To act as a committee member, import one of the committee accounts into MetaMask (the owner holds the keys).

## 9. Demo Steps

1. Record 2 or 3 contributions. The balance goes up.
2. Create a spending request (for example "Senior jerseys").
3. Approve it with 3 different committee accounts. After the 3rd approval it becomes **Approved and spent** and the balance drops.
4. Try to approve twice with the same account. The contract rejects it.
5. Connect with a non-committee account. It is a Viewer and has no buttons.

## 10. Limitations (Honest Notes)

- This is a **prototype on a test network**. No real money moves.
- Real payments in Ethiopia are made by cash, Telebirr, or bank transfer. The system **records** those payments with a reference number.
- The committee must be honest when entering amounts. The blockchain keeps the record from being changed afterwards, but it cannot check that cash really changed hands. A full version would link to digital payments.
- Committee members are fixed when the contract is deployed.

## 11. Future Work

- Connect to Telebirr or bank payment confirmations.
- Let contributors vote on how the money is spent.
- Allow view-only access without a wallet.
- Support equb groups, charity drives, and other community funds using the same system.
- Use a cheaper network or a local solution for real deployment.

## 12. Tech Stack

Solidity (smart contract), Remix IDE, Ethereum Sepolia testnet, HTML, CSS, JavaScript, ethers.js, MetaMask.
