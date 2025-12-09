import { ScrollArea } from "@/components/ui/scroll-area";
import type { OrderBookData } from "@/hooks/useBinanceWebSocket";

interface OrderBookEntry {
  price: number;
  size: number;
  total: number;
}

const mockAsks: OrderBookEntry[] = [
  { price: 97850.00, size: 2.45, total: 240000 },
  { price: 97800.00, size: 1.80, total: 176000 },
  { price: 97750.00, size: 3.20, total: 312000 },
  { price: 97700.00, size: 0.95, total: 93000 },
  { price: 97650.00, size: 5.10, total: 498000 },
  { price: 97600.00, size: 2.30, total: 224000 },
  { price: 97550.00, size: 1.15, total: 112000 },
  { price: 97500.00, size: 4.50, total: 439000 },
].reverse();

const mockBids: OrderBookEntry[] = [
  { price: 97450.00, size: 3.80, total: 370000 },
  { price: 97400.00, size: 2.10, total: 205000 },
  { price: 97350.00, size: 5.60, total: 545000 },
  { price: 97300.00, size: 1.90, total: 185000 },
  { price: 97250.00, size: 4.20, total: 409000 },
  { price: 97200.00, size: 2.70, total: 263000 },
  { price: 97150.00, size: 1.45, total: 141000 },
  { price: 97100.00, size: 6.30, total: 614000 },
];

interface OrderBookProps {
  liveData?: OrderBookData;
  currentPrice?: number;
}

export function OrderBook({ liveData, currentPrice = 97475.00 }: OrderBookProps) {
  const hasLiveData = liveData && liveData.asks.length > 0 && liveData.bids.length > 0;
  
  const asks = hasLiveData ? liveData.asks.slice(0, 8).reverse() : mockAsks;
  const bids = hasLiveData ? liveData.bids.slice(0, 8) : mockBids;
  
  const maxTotal = Math.max(
    ...asks.map(a => a.total),
    ...bids.map(b => b.total)
  );

  const spread = asks.length > 0 && bids.length > 0 
    ? asks[asks.length - 1].price - bids[0].price 
    : 25;
  const spreadPercent = (spread / currentPrice) * 100;

  return (
    <div className="terminal-panel h-full flex flex-col" data-testid="panel-orderbook">
      <div className="terminal-panel-header">
        <span>Order Book</span>
        <span className="text-xs">BTC/USDT</span>
      </div>
      
      <div className="grid grid-cols-3 px-2 py-1 text-[10px] text-muted-foreground border-b border-border">
        <span>Price (USD)</span>
        <span className="text-right">Size (BTC)</span>
        <span className="text-right">Total (USD)</span>
      </div>
      
      <ScrollArea className="flex-1 terminal-scroll">
        <div className="flex flex-col">
          {asks.map((entry, i) => (
            <div
              key={`ask-${i}`}
              className="orderbook-row relative"
              data-testid={`row-ask-${i}`}
            >
              <div
                className="absolute right-0 top-0 bottom-0 volume-bar-ask"
                style={{ width: `${(entry.total / maxTotal) * 100}%` }}
              />
              <span className="price-ask relative z-10">${entry.price.toFixed(2)}</span>
              <span className="text-right relative z-10">{entry.size.toFixed(4)}</span>
              <span className="text-right text-muted-foreground relative z-10">
                ${(entry.total / 1000).toFixed(1)}K
              </span>
            </div>
          ))}
          
          <div className="px-2 py-2 bg-muted/30 border-y border-border text-center">
            <span className="text-lg font-bold price-bid" data-testid="text-spread-price">
              ${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-muted-foreground ml-2">
              Spread: ${spread.toFixed(2)} ({spreadPercent.toFixed(3)}%)
            </span>
          </div>
          
          {bids.map((entry, i) => (
            <div
              key={`bid-${i}`}
              className="orderbook-row relative"
              data-testid={`row-bid-${i}`}
            >
              <div
                className="absolute left-0 top-0 bottom-0 volume-bar-bid"
                style={{ width: `${(entry.total / maxTotal) * 100}%` }}
              />
              <span className="price-bid relative z-10">${entry.price.toFixed(2)}</span>
              <span className="text-right relative z-10">{entry.size.toFixed(4)}</span>
              <span className="text-right text-muted-foreground relative z-10">
                ${(entry.total / 1000).toFixed(1)}K
              </span>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
