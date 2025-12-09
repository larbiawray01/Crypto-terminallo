import { useMemo } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { OrderBookData } from "@/hooks/useBinanceWebSocket";

interface DomLevel {
  price: number;
  bidSize: number;
  askSize: number;
}

interface DomLadderProps {
  liveData?: OrderBookData;
}

export function DomLadder({ liveData }: DomLadderProps) {
  const levels = useMemo(() => {
    const hasLiveData = liveData && liveData.bids.length > 0 && liveData.asks.length > 0;
    
    if (hasLiveData) {
      const midPrice = (liveData.bids[0].price + liveData.asks[0].price) / 2;
      const priceStep = 10;
      const numLevels = 25;
      
      const result: DomLevel[] = [];
      
      for (let i = 0; i < numLevels; i++) {
        const price = midPrice + (Math.floor(numLevels / 2) - i) * priceStep;
        
        const bid = liveData.bids.find(b => Math.abs(b.price - price) < priceStep / 2);
        const ask = liveData.asks.find(a => Math.abs(a.price - price) < priceStep / 2);
        
        result.push({
          price: Math.round(price * 100) / 100,
          bidSize: bid ? bid.size : 0,
          askSize: ask ? ask.size : 0,
        });
      }
      
      return result;
    }
    
    const currentPrice = 97475.00;
    return Array.from({ length: 25 }, (_, i) => {
      const price = currentPrice + (12 - i) * 25;
      return {
        price,
        bidSize: price <= currentPrice ? Math.random() * 10 + 0.5 : 0,
        askSize: price > currentPrice ? Math.random() * 10 + 0.5 : 0,
      };
    });
  }, [liveData]);

  const maxSize = Math.max(...levels.map(l => Math.max(l.bidSize, l.askSize)), 0.1);
  const currentPrice = liveData && liveData.bids.length > 0 && liveData.asks.length > 0
    ? (liveData.bids[0].price + liveData.asks[0].price) / 2
    : 97475.00;

  return (
    <div className="terminal-panel h-full flex flex-col" data-testid="panel-dom-ladder">
      <div className="terminal-panel-header">
        <span>DOM Ladder</span>
        <span className="text-xs">Depth</span>
      </div>
      
      <div className="grid grid-cols-3 px-2 py-1 text-[10px] text-muted-foreground border-b border-border">
        <span className="text-center">Bid Size</span>
        <span className="text-center">Price</span>
        <span className="text-center">Ask Size</span>
      </div>
      
      <ScrollArea className="flex-1 terminal-scroll">
        <div className="flex flex-col">
          {levels.map((level, i) => {
            const isCurrentPrice = Math.abs(level.price - currentPrice) < 15;
            return (
              <div
                key={i}
                className={`dom-row px-1 py-0.5 ${isCurrentPrice ? 'bg-[hsl(var(--terminal-yellow)/0.2)] border-y border-[hsl(var(--terminal-yellow)/0.5)]' : ''}`}
                data-testid={`row-dom-${i}`}
              >
                <div className="relative flex-1 h-5 flex items-center justify-end pr-1">
                  {level.bidSize > 0 && (
                    <>
                      <div
                        className="absolute right-0 top-0 bottom-0 bg-[hsl(var(--terminal-green)/0.3)] rounded-l"
                        style={{ width: `${(level.bidSize / maxSize) * 100}%` }}
                      />
                      <span className="relative z-10 price-bid text-xs">
                        {level.bidSize.toFixed(2)}
                      </span>
                    </>
                  )}
                </div>
                
                <div className={`w-24 text-center text-xs font-mono ${isCurrentPrice ? 'font-bold text-[hsl(var(--terminal-yellow))]' : 'text-muted-foreground'}`}>
                  ${level.price.toFixed(2)}
                </div>
                
                <div className="relative flex-1 h-5 flex items-center pl-1">
                  {level.askSize > 0 && (
                    <>
                      <div
                        className="absolute left-0 top-0 bottom-0 bg-[hsl(var(--terminal-red)/0.3)] rounded-r"
                        style={{ width: `${(level.askSize / maxSize) * 100}%` }}
                      />
                      <span className="relative z-10 price-ask text-xs">
                        {level.askSize.toFixed(2)}
                      </span>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
