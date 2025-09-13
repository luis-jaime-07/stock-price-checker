"use strict";

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const apiRouter = require("./routes/api");

const app = express();

// Strict CSP for FCC tests
app.use(
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],       // only from own server
      scriptSrc: ["'self'"],        // only scripts from own server
      styleSrc: ["'self'"],         // only styles from own server
      connectSrc: [
        "'self'",
        "https://stock-price-checker-proxy.freecodecamp.rocks/"
      ],
      imgSrc: ["'self'", "data:"],  // images allowed
      fontSrc: ["'self'"],          // fonts allowed
      objectSrc: ["'none'"],        // block plugins
    },
  })
);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mount API routes
app.use("/api", apiRouter);

// Root endpoint
app.get("/", (req, res) => {
  res.send("Stock Price Checker API");
});

// Start server
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
