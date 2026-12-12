# My Nivasa

[Open the live demo](https://my-nivasa.vercel.app) · [Compare repair quotes](https://my-nivasa.vercel.app/owner/repairs?repair=rep-gomti-basin#quotes)

My Nivasa helps owners living away from Lucknow manage rental properties. A local manager inspects a problem and collects quotes. The owner compares costs, visit dates and warranties before work can begin.

## Try the repair workflow

1. Choose **Follow a sample repair** on the homepage. Compare three quotes for the leak at Gomti Residence.
2. Request a revision or select a quote and confirm the terms in the demo.
3. Switch to **Manager** in the same browser. In **Maintenance & Repairs**, start the approved job, add a completion note and publish the photo and sample invoice.
4. Switch back to **Owner** and open **Repairs** to review the timeline, photos and invoice.

For a completed example without changing the sample data, open **Hazratganj Court** in the owner's repair list and choose **Preview Invoice**.

## Other features

- Owners can check occupancy, rent receipts, payouts and inspection reports.
- Managers can record partial rent payments and schedule inspections.
- Administrators can assign properties, review partners and trace fee calculations. The demo applies an 8% fee to rent collected and tracks repair invoices separately.

The demo stores sample data in the current browser's local storage. It does not process payments or dispatch vendors. Use **Reset sample data** to restore the starting records.

## Run locally

Use Node.js 24 and npm. No API keys or database setup are required.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Run the tests and production build with the following commands.

```sh
npm test
npm run build
npm run preview
```

## Code guide

The app uses React, TypeScript, React Router, Tailwind CSS and Vite. Vercel serves the static build from `dist/`.

| Location | Contents |
| --- | --- |
| [src/pages](src/pages) | Public pages and the owner, manager, admin and vendor preview screens |
| [src/domain/actions.ts](src/domain/actions.ts) | Repair approvals, rent collection, inspections and audit events |
| [src/domain/money.ts](src/domain/money.ts) | Rent and fee calculations in paise |
| [src/state](src/state) | Shared demo state across the portals |
| [src/domain/__tests__](src/domain/__tests__) | Vitest logic and interface tests |
