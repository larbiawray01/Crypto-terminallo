import { useState, useEffect, useRef, useCallback } from "react";

export interface TradeData {
  price: number;
  quantity: number;
  timestamp: number;
  isBuyerMaker: boolean;
}

export interface OrderBookLevel {
  price: number;
  size: number;
  total: number;
}

export interface OrderBookData {
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  lastUpdateId: number;
}

export interface KlineData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  isClosed: boolean;
}

interface BinanceTradeEvent {
  e: string;
  E: number;
  s: string;
  t: number;
  p: string;
  q: string;
  b: number;
  a: number;
  T: number;
  m: boolean;
  M: boolean;
}

interface BinanceDepthEvent {
  e: string;
  E: number;
  s: string;
  U: number;
  u: number;
  b: [string, string][];
  a: [string, string][];
}

interface BinanceKlineEvent {
  e: string;
  E: number;
  s: string;
  k: {
    t: number;
    T: number;
    s: string;
    i: string;
    f: number;
    L: number;
    o: string;
    c: string;
    h: string;
    l: string;
    v: string;
    n: number;
    x: boolean;
    q: string;
    V: string;
    Q: string;
    B: string;
  };
}

interface BinanceDepthSnapshot {
  lastUpdateId: number;
  bids: [string, string][];
  asks: [string, string][];
}

interface Binance24hrTicker {
  symbol: string;
  priceChange: string;
  priceChangePercent: string;
  lastPrice: string;
  openPrice: string;
  highPrice: string;
  lowPrice: string;
  volume: string;
}

const BINANCE_WS_URL = "wss://stream.binance.com:9443/ws";

export function useBinanceWebSocket() {
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [priceChange24h, setPriceChange24h] = useState<number>(0);
  const [orderBook, setOrderBook] = useState<OrderBookData>({
    bids: [],
    asks: [],
    lastUpdateId: 0,
  });
  const [klines, setKlines] = useState<KlineData[]>([]);
  const [lastTrade, setLastTrade] = useState<TradeData | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [hasInitialData, setHasInitialData] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const snapshotLastUpdateIdRef = useRef<number>(0);
  const depthBufferRef = useRef<BinanceDepthEvent[]>([]);
  const orderBookMapRef = useRef<{ bids: Map<number, number>; asks: Map<number, number> }>({
    bids: new Map(),
    asks: new Map(),
  });

  const updateOrderBookState = useCallback(() => {
    const sortedBids = Array.from(orderBookMapRef.current.bids.entries())
      .filter(([, size]) => size > 0)
      .sort((a, b) => b[0] - a[0])
      .slice(0, 15);

    const sortedAsks = Array.from(orderBookMapRef.current.asks.entries())
      .filter(([, size]) => size > 0)
      .sort((a, b) => a[0] - b[0])
      .slice(0, 15);

    let bidTotal = 0;
    const bids: OrderBookLevel[] = sortedBids.map(([price, size]) => {
      bidTotal += price * size;
      return { price, size, total: bidTotal };
    });

    let askTotal = 0;
    const asks: OrderBookLevel[] = sortedAsks.map(([price, size]) => {
      askTotal += price * size;
      return { price, size, total: askTotal };
    });

    setOrderBook({
      bids,
      asks,
      lastUpdateId: snapshotLastUpdateIdRef.current,
    });
  }, []);

  const applyDepthUpdate = useCallback((data: BinanceDepthEvent) => {
    data.b.forEach(([price, size]) => {
      const p = parseFloat(price);
      const s = parseFloat(size);
      if (s === 0) {
        orderBookMapRef.current.bids.delete(p);
      } else {
        orderBookMapRef.current.bids.set(p, s);
      }
    });

    data.a.forEach(([price, size]) => {
      const p = parseFloat(price);
      const s = parseFloat(size);
      if (s === 0) {
        orderBookMapRef.current.asks.delete(p);
      } else {
        orderBookMapRef.current.asks.set(p, s);
      }
    });

    snapshotLastUpdateIdRef.current = data.u;
    updateOrderBookState();
  }, [updateOrderBookState]);

  const processDepth = useCallback((data: BinanceDepthEvent) => {
    if (snapshotLastUpdateIdRef.current === 0) {
      depthBufferRef.current.push(data);
      return;
    }

    if (data.u <= snapshotLastUpdateIdRef.current) {
      return;
    }

    applyDepthUpdate(data);
  }, [applyDepthUpdate]);

  const processTrade = useCallback((data: BinanceTradeEvent) => {
    const price = parseFloat(data.p);
    setCurrentPrice(price);

    setLastTrade({
      price,
      quantity: parseFloat(data.q),
      timestamp: data.T,
      isBuyerMaker: data.m,
    });
  }, []);

  const processKline = useCallback((data: BinanceKlineEvent) => {
    const kline = data.k;
    const newKline: KlineData = {
      time: kline.t,
      open: parseFloat(kline.o),
      high: parseFloat(kline.h),
      low: parseFloat(kline.l),
      close: parseFloat(kline.c),
      volume: parseFloat(kline.v),
      isClosed: kline.x,
    };

    setKlines((prev) => {
      const existing = prev.findIndex((k) => k.time === newKline.time);
      if (existing !== -1) {
        const updated = [...prev];
        updated[existing] = newKline;
        return updated;
      }
      return [...prev, newKline].slice(-100);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const fetchInitialData = async () => {
      try {
        const [depthRes, tickerRes] = await Promise.all([
          fetch("/api/binance/depth?symbol=BTCUSDT&limit=20"),
          fetch("/api/binance/ticker?symbol=BTCUSDT"),
        ]);

        if (!mounted) return;

        if (!depthRes.ok || !tickerRes.ok) {
          throw new Error("Failed to fetch initial data");
        }

        const depthData: BinanceDepthSnapshot = await depthRes.json();
        const tickerData: Binance24hrTicker = await tickerRes.json();

        if (!mounted) return;

        snapshotLastUpdateIdRef.current = depthData.lastUpdateId;
        
        orderBookMapRef.current.bids.clear();
        orderBookMapRef.current.asks.clear();
        
        depthData.bids.forEach(([price, size]) => {
          orderBookMapRef.current.bids.set(parseFloat(price), parseFloat(size));
        });
        
        depthData.asks.forEach(([price, size]) => {
          orderBookMapRef.current.asks.set(parseFloat(price), parseFloat(size));
        });

        updateOrderBookState();

        const lastPrice = parseFloat(tickerData.lastPrice);
        const priceChangePercent = parseFloat(tickerData.priceChangePercent);
        
        setCurrentPrice(lastPrice);
        setPriceChange24h(priceChangePercent);
        setHasInitialData(true);

        depthBufferRef.current.forEach((event) => {
          if (event.u > snapshotLastUpdateIdRef.current) {
            applyDepthUpdate(event);
          }
        });
        depthBufferRef.current = [];
      } catch (err) {
        console.error("Failed to fetch initial data:", err);
        if (mounted) {
          setConnectionError("Failed to fetch market data");
          setHasInitialData(true);
        }
      }
    };

    const connectWebSocket = () => {
      if (ws?.readyState === WebSocket.OPEN) return;

      const streams = ["btcusdt@trade", "btcusdt@depth@100ms", "btcusdt@kline_1m"];
      const wsUrl = `${BINANCE_WS_URL}/${streams.join("/")}`;

      try {
        ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (mounted) {
            setIsConnected(true);
            setConnectionError(null);
          }
        };

        ws.onmessage = (event) => {
          if (!mounted) return;
          try {
            const data = JSON.parse(event.data);
            if (data.e === "trade") {
              processTrade(data as BinanceTradeEvent);
            } else if (data.e === "depthUpdate") {
              processDepth(data as BinanceDepthEvent);
            } else if (data.e === "kline") {
              processKline(data as BinanceKlineEvent);
            }
          } catch (err) {
            console.error("Failed to parse WebSocket message:", err);
          }
        };

        ws.onerror = () => {
          if (mounted) {
            setConnectionError("WebSocket unavailable");
            setIsConnected(false);
          }
        };

        ws.onclose = () => {
          if (mounted) {
            setIsConnected(false);
            snapshotLastUpdateIdRef.current = 0;
            depthBufferRef.current = [];
            reconnectTimer = setTimeout(connectWebSocket, 10000);
            reconnectTimeoutRef.current = reconnectTimer;
          }
        };
      } catch (err) {
        if (mounted) {
          setConnectionError("WebSocket unavailable");
          setIsConnected(false);
        }
      }
    };

    fetchInitialData();
    connectWebSocket();

    return () => {
      mounted = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (ws) ws.close();
      if (wsRef.current) wsRef.current.close();
    };
  }, [updateOrderBookState, applyDepthUpdate, processDepth, processTrade, processKline]);

  const reconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
    }
  }, []);

  return {
    currentPrice,
    priceChange24h,
    orderBook,
    klines,
    lastTrade,
    isConnected,
    hasInitialData,
    connectionError,
    reconnect,
  };
}
