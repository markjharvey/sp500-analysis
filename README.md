# How Often Does the Market Move?

A simple tool to see how often the S&P 500 has big up or down days.

Pick a date range, choose a percentage threshold, and find out how many trading days the market moved beyond that threshold.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How It Works

The app fetches historical S&P 500 data from Yahoo Finance and counts how many days the market rose or dropped by more than your chosen percentage.

For example: "How many days did the market drop more than 3% since the year 2000?"

## Tech Stack

- Next.js 16
- React 19
- Tailwind CSS 4
- Yahoo Finance API (free, no key required)
