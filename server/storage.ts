import { type User, type InsertUser, type WatchlistItem, type MarketData, type PriceAlert } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getWatchlist(userId: string): Promise<WatchlistItem[]>;
  addToWatchlist(userId: string, symbol: string, name: string): Promise<WatchlistItem>;
  removeFromWatchlist(itemId: string): Promise<void>;
  
  getMarketData(symbol: string): Promise<MarketData | undefined>;
  updateMarketData(data: Partial<MarketData> & { symbol: string; name: string }): Promise<MarketData>;
  getAllMarketData(): Promise<MarketData[]>;
  
  getPriceAlerts(userId: string): Promise<PriceAlert[]>;
  createPriceAlert(userId: string, symbol: string, condition: string, targetPrice: number): Promise<PriceAlert>;
  deletePriceAlert(alertId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private watchlist: Map<string, WatchlistItem>;
  private marketData: Map<string, MarketData>;
  private priceAlerts: Map<string, PriceAlert>;

  constructor() {
    this.users = new Map();
    this.watchlist = new Map();
    this.marketData = new Map();
    this.priceAlerts = new Map();
    
    // Initialize with some popular crypto data
    this.initializeMarketData();
  }

  private initializeMarketData() {
    const cryptos = [
      { symbol: "BTC", name: "Bitcoin", price: 42000 },
      { symbol: "ETH", name: "Ethereum", price: 2500 },
      { symbol: "BNB", name: "Binance Coin", price: 600 },
      { symbol: "ADA", name: "Cardano", price: 0.95 },
      { symbol: "XRP", name: "Ripple", price: 2.50 },
    ];
    
    cryptos.forEach(crypto => {
      this.marketData.set(crypto.symbol, {
        id: randomUUID(),
        symbol: crypto.symbol,
        name: crypto.name,
        currentPrice: String(crypto.price),
        marketCap: String(crypto.price * 1000000),
        volume24h: String(Math.random() * 10000000),
        priceChange24h: String((Math.random() - 0.5) * 10),
        lastUpdated: new Date(),
      });
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getWatchlist(userId: string): Promise<WatchlistItem[]> {
    return Array.from(this.watchlist.values()).filter(w => w.userId === userId);
  }

  async addToWatchlist(userId: string, symbol: string, name: string): Promise<WatchlistItem> {
    const id = randomUUID();
    const item: WatchlistItem = {
      id,
      userId,
      symbol,
      name,
      createdAt: new Date(),
    };
    this.watchlist.set(id, item);
    return item;
  }

  async removeFromWatchlist(itemId: string): Promise<void> {
    this.watchlist.delete(itemId);
  }

  async getMarketData(symbol: string): Promise<MarketData | undefined> {
    return this.marketData.get(symbol);
  }

  async updateMarketData(data: Partial<MarketData> & { symbol: string; name: string }): Promise<MarketData> {
    const existing = this.marketData.get(data.symbol);
    const updated: MarketData = {
      id: existing?.id || randomUUID(),
      symbol: data.symbol,
      name: data.name,
      currentPrice: data.currentPrice || existing?.currentPrice || null,
      marketCap: data.marketCap || existing?.marketCap || null,
      volume24h: data.volume24h || existing?.volume24h || null,
      priceChange24h: data.priceChange24h || existing?.priceChange24h || null,
      lastUpdated: new Date(),
    };
    this.marketData.set(data.symbol, updated);
    return updated;
  }

  async getAllMarketData(): Promise<MarketData[]> {
    return Array.from(this.marketData.values());
  }

  async getPriceAlerts(userId: string): Promise<PriceAlert[]> {
    return Array.from(this.priceAlerts.values()).filter(a => a.userId === userId);
  }

  async createPriceAlert(userId: string, symbol: string, condition: string, targetPrice: number): Promise<PriceAlert> {
    const id = randomUUID();
    const alert: PriceAlert = {
      id,
      userId,
      symbol,
      condition,
      targetPrice: String(targetPrice),
      isActive: true,
      createdAt: new Date(),
    };
    this.priceAlerts.set(id, alert);
    return alert;
  }

  async deletePriceAlert(alertId: string): Promise<void> {
    this.priceAlerts.delete(alertId);
  }
}

export const storage = new MemStorage();
