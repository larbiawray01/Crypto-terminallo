import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

const BINANCE_REST_URL = "https://api.binance.com/api/v3";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Binance API Proxy Routes
  app.get("/api/binance/depth", async (req, res) => {
    try {
      const { symbol = "BTCUSDT", limit = "20" } = req.query;
      const response = await fetch(`${BINANCE_REST_URL}/depth?symbol=${symbol}&limit=${limit}`);
      if (!response.ok) {
        throw new Error(`Binance API error: ${response.status}`);
      }
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Failed to fetch depth:", error);
      res.status(500).json({ error: "Failed to fetch order book data" });
    }
  });

  app.get("/api/binance/ticker", async (req, res) => {
    try {
      const { symbol = "BTCUSDT" } = req.query;
      const response = await fetch(`${BINANCE_REST_URL}/ticker/24hr?symbol=${symbol}`);
      if (!response.ok) {
        throw new Error(`Binance API error: ${response.status}`);
      }
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Failed to fetch ticker:", error);
      res.status(500).json({ error: "Failed to fetch ticker data" });
    }
  });

  app.get("/api/binance/klines", async (req, res) => {
    try {
      const { symbol = "BTCUSDT", interval = "1m", limit = "100" } = req.query;
      const response = await fetch(`${BINANCE_REST_URL}/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`);
      if (!response.ok) {
        throw new Error(`Binance API error: ${response.status}`);
      }
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Failed to fetch klines:", error);
      res.status(500).json({ error: "Failed to fetch klines data" });
    }
  });

  // Market Data Routes
  app.get("/api/market", async (req, res) => {
    try {
      const marketData = await storage.getAllMarketData();
      res.json(marketData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch market data" });
    }
  });

  app.get("/api/market/:symbol", async (req, res) => {
    try {
      const { symbol } = req.params;
      const data = await storage.getMarketData(symbol.toUpperCase());
      if (!data) {
        res.status(404).json({ error: "Market data not found" });
        return;
      }
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch market data" });
    }
  });

  // Watchlist Routes
  app.get("/api/watchlist/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const watchlist = await storage.getWatchlist(userId);
      res.json(watchlist);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch watchlist" });
    }
  });

  app.post("/api/watchlist/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const { symbol, name } = req.body;
      const item = await storage.addToWatchlist(userId, symbol, name);
      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to add to watchlist" });
    }
  });

  app.delete("/api/watchlist/:itemId", async (req, res) => {
    try {
      const { itemId } = req.params;
      await storage.removeFromWatchlist(itemId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to remove from watchlist" });
    }
  });

  // Price Alert Routes
  app.get("/api/alerts/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const alerts = await storage.getPriceAlerts(userId);
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch alerts" });
    }
  });

  app.post("/api/alerts/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const { symbol, condition, targetPrice } = req.body;
      const alert = await storage.createPriceAlert(
        userId,
        symbol,
        condition,
        targetPrice
      );
      res.status(201).json(alert);
    } catch (error) {
      res.status(500).json({ error: "Failed to create alert" });
    }
  });

  app.delete("/api/alerts/:alertId", async (req, res) => {
    try {
      const { alertId } = req.params;
      await storage.deletePriceAlert(alertId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete alert" });
    }
  });

  return httpServer;
}
