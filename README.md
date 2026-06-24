# Rilox EV — Invoice Generator (Marut Enterprise)

A private, owner-only GST tax-invoice generator for **Marut Enterprise**, the Rilox EV
dealership on Relief Road, Ahmedabad. The owner logs in, fills the customer + vehicle
details, sees a live A4 preview, and prints it (or saves as PDF) straight from the browser.

Built with **Next.js 16** (App Router) + **Tailwind CSS v4**, deploys to **Vercel**.
No external database — invoice history and numbering are stored in the browser, with
one-click backup export/import.

---

## Features

- 🔒 **Password-protected** (single owner). Signed, HttpOnly session cookie.
- 🧾 **Faithful tax invoice** matching the dealership's existing format (seller / buyer /
  consignee, invoice meta grid, item table with chassis/motor/battery/charger numbers,
  warranty terms, HSN/SAC).
- 🧮 **Automatic GST** — 5% on EVs, split into CGST 2.5% + SGST 2.5% (intra-Gujarat) or
  IGST 5% automatically when the buyer is in another state.
- 🔢 **Auto invoice numbering** (zero-padded, editable) that increments on each save.
- 💬 **Amount in words** (Indian numbering: lakh / crore), round-off handling.
- 📲 **Scan & Pay QR** generated from your UPI ID, encoding the exact invoice total.
- 🖨️ **Print / Save as PDF** — one click, print-isolated A4 layout.
- 🗂️ **History** of saved invoices (re-open, re-print, delete) + **Backup** export/import (JSON).
- ⚙️ **Settings** to edit seller, bank, UPI and numbering without touching code.

---

## Run locally

```bash
npm install
cp .env.example .env.local   # then edit the values
npm run dev                  # http://localhost:3000
```

Log in with the `APP_PASSWORD` you set in `.env.local`.

### Environment variables

| Variable       | Purpose                                                        |
| -------------- | -------------------------------------------------------------- |
| `APP_PASSWORD` | The password the owner types to log in.                        |
| `AUTH_SECRET`  | Random string used to sign the login cookie (keep it secret).  |

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Deploy to Vercel (one-time, ~5 minutes)

1. **Push to GitHub** (or run `vercel` from the CLI). For example:
   ```bash
   git add -A && git commit -m "Rilox invoice generator"
   git branch -M main
   git remote add origin https://github.com/<you>/rilox-invoice.git
   git push -u origin main
   ```
2. Go to **vercel.com → Add New → Project**, import the repo. Framework auto-detects as
   **Next.js** — leave the defaults.
3. Under **Settings → Environment Variables**, add (for the **Production** environment):
   - `APP_PASSWORD` → a strong password for the owner
   - `AUTH_SECRET` → the random hex string from above
4. Click **Deploy**. Done — share the URL + password with the owner.

> Whenever you change `APP_PASSWORD` / `AUTH_SECRET` in Vercel, **redeploy** so the new
> values take effect.

---

## How the owner uses it

1. Open the site, enter the password.
2. Fill **Buyer** details, pick the **vehicle model** (auto-fills HSN, specs, warranty),
   type the **price** and the vehicle's **chassis / motor / battery / charger numbers**.
3. The right side updates live. Click **🖨 Print / Save PDF** to print or save.
4. Click **Save to History** to store the invoice and advance the invoice number.
5. **Settings** → set the **UPI ID** once so the payment QR appears on every invoice.
6. **Settings → Export backup** occasionally to keep a safe copy of all invoices.

### One-time setup in Settings
- Set the **UPI ID** (e.g. `marutenterprise@okhdfcbank`) so the Scan & Pay QR works.
- Confirm the **bank details** and **next invoice number** (defaults to `06`, matching the
  last paper invoice `05`).

---

## Data & privacy

- Invoice history and settings live in the **owner's browser** (`localStorage`) — nothing
  is sent to any third party. Use the same browser/computer, and **export backups** so a
  cache-clear never loses data. A backup can be imported on a new machine in seconds.
- All pages are blocked behind the login cookie via `src/proxy.ts`.

## Project map

```
src/
  proxy.ts                 # auth guard (Next 16 "proxy", formerly middleware)
  lib/
    auth.ts                # HMAC-signed session cookie (Web Crypto)
    types.ts               # data models
    gst.ts                 # GST + totals + round-off
    numberToWords.ts       # Indian amount-in-words + ₹ formatting
    defaults.ts            # seller defaults + Rilox model presets + factories
    upi.ts                 # UPI deep-link builder for the QR
    storage.ts             # localStorage: settings, invoices, backup
  components/
    InvoiceForm.tsx        # the editor
    InvoicePreview.tsx     # the printable A4 invoice
    SettingsPanel.tsx      # seller/bank/UPI/numbering + backup
    QRCode.tsx             # UPI QR renderer
  app/
    login/page.tsx         # login screen
    api/login, api/logout  # session endpoints
    page.tsx               # main app (form + live preview)
    invoices/page.tsx      # saved-invoice history
```
