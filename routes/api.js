"use strict";

const express = require("express");
const router = express.Router();

const fetcher = (url, opts) =>
  (globalThis.fetch ? globalThis.fetch(url, opts) : require("node-fetch")(url, opts));

// In-memory likes DB: { SYMBOL: SetOfIPs }
const likesDB = {};

// Helper: anonymize IP (truncate last octet)
function anonymizeIP(ip) {
  if (!ip) return "";
  const s = String(ip);
  const ipv4Match = s.match(/(\d+\.\d+\.\d+\.\d+)$/);
  if (ipv4Match) {
    const parts = ipv4Match[1].split(".");
    parts[3] = "0";
    return parts.join(".");
  }
  return s;
}

// Fetch stock quote via FCC proxy
async function fetchQuote(symbol) {
  const url = `https://stock-price-checker-proxy.freecodecamp.rocks/v1/stock/${encodeURIComponent(symbol)}/quote`;
  const res = await fetcher(url);
  if (!res.ok) throw new Error("Invalid stock symbol");
  const data = await res.json();
  return data;
}

router.get("/stock-prices", async (req, res) => {
  try {
    let { stock, like } = req.query;
    if (!stock) return res.status(400).json({ error: "stock query parameter required" });

    // Handle 1 or 2 stocks
    let stocks = Array.isArray(stock) ? stock.slice(0, 2) : [stock];
    stocks = stocks.map((s) => (isNaN(s) ? String(s).trim().toUpperCase() : s));

    const rawIp = req.ip || req.headers["x-forwarded-for"] || req.connection.remoteAddress;
    const anonIp = anonymizeIP(rawIp);

    const results = [];

    for (const s of stocks) {
      try {
        const data = await fetchQuote(s);
        const symbol = (data.symbol || s).toUpperCase();

        if (!likesDB[symbol]) likesDB[symbol] = new Set();

        if (like === "true" || like === true) {
          likesDB[symbol].add(anonIp);
        }

        let price = data.latestPrice ?? data.latest_price ?? data.close ?? data.price;
        price = price !== undefined ? Number(price) : NaN;

        results.push({ stock: symbol, price, likes: likesDB[symbol].size });
      } catch {
        return res.status(200).json({ error: "Invalid stock symbol" });
      }
    }

    if (results.length === 2) {
      const a = results[0], b = results[1];
      return res.json({
        stockData: [
          { stock: a.stock, price: a.price, rel_likes: a.likes - b.likes },
          { stock: b.stock, price: b.price, rel_likes: b.likes - a.likes },
        ],
      });
    }

    return res.json({ stockData: results[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
