import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import type { KlineData } from "@/hooks/useBinanceWebSocket";

interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

const generateMockData = (count: number, volatility: number): CandleData[] => {
  const data: CandleData[] = [];
  let price = 97000;
  
  for (let i = 0; i < count; i++) {
    const change = (Math.random() - 0.48) * volatility;
    const open = price;
    const close = price + change;
    const wickSize = Math.random() * (volatility / 3);
    const high = Math.max(open, close) + wickSize;
    const low = Math.min(open, close) - wickSize;
    const volume = Math.random() * 50000 + 10000;
    
    data.push({
      time: `${i + 1}`,
      open,
      high,
      low,
      close,
      volume,
    });
    
    price = close;
  }
  return data;
};

const timeframeConfig: Record<string, { count: number; volatility: number }> = {
  "1m": { count: 60, volatility: 200 },
  "5m": { count: 48, volatility: 400 },
  "15m": { count: 40, volatility: 600 },
  "1H": { count: 30, volatility: 1000 },
  "4H": { count: 24, volatility: 1500 },
  "1D": { count: 20, volatility: 2500 },
};

const timeframes = ["1m", "5m", "15m", "1H", "4H", "1D"];

interface CandleProps {
  x: number;
  y: number;
  width: number;
  open: number;
  high: number;
  low: number;
  close: number;
  scaleY: (value: number) => number;
}

function Candle({ x, y, width, open, high, low, close, scaleY }: CandleProps) {
  const isBullish = close >= open;
  const color = isBullish ? "hsl(var(--terminal-green))" : "hsl(var(--terminal-red))";
  
  const bodyTop = scaleY(Math.max(open, close));
  const bodyBottom = scaleY(Math.min(open, close));
  const bodyHeight = Math.max(bodyBottom - bodyTop, 1);
  
  const wickTop = scaleY(high);
  const wickBottom = scaleY(low);
  const wickX = x + width / 2;
  
  return (
    <g>
      <line
        x1={wickX}
        y1={wickTop}
        x2={wickX}
        y2={wickBottom}
        stroke={color}
        strokeWidth={1}
      />
      <rect
        x={x + width * 0.15}
        y={bodyTop}
        width={width * 0.7}
        height={bodyHeight}
        fill={color}
        stroke={color}
        strokeWidth={0.5}
      />
    </g>
  );
}

interface PriceChartProps {
  liveKlines?: KlineData[];
  currentPrice?: number;
}

export function PriceChart({ liveKlines, currentPrice: livePriceOverride }: PriceChartProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState("1m");
  
  const data = useMemo(() => {
    if (liveKlines && liveKlines.length > 5 && selectedTimeframe === "1m") {
      return liveKlines.map((k, i) => ({
        time: `${i + 1}`,
        open: k.open,
        high: k.high,
        low: k.low,
        close: k.close,
        volume: k.volume,
      }));
    }
    
    const config = timeframeConfig[selectedTimeframe];
    return generateMockData(config.count, config.volatility);
  }, [selectedTimeframe, liveKlines]);
  
  const currentPrice = livePriceOverride && livePriceOverride > 0 
    ? livePriceOverride 
    : (data[data.length - 1]?.close || 0);
  const priceChange = currentPrice - data[0]?.open;
  const priceChangePercent = data[0]?.open ? (priceChange / data[0]?.open) * 100 : 0;
  
  const chartPadding = { top: 20, right: 60, bottom: 30, left: 10 };
  const volumeHeight = 60;
  
  const priceMin = Math.min(...data.map(d => d.low));
  const priceMax = Math.max(...data.map(d => d.high));
  const volumeMax = Math.max(...data.map(d => d.volume));
  const priceRange = priceMax - priceMin;
  const pricePadding = priceRange * 0.1;
  
  return (
    <div className="terminal-panel h-full flex flex-col" data-testid="panel-price-chart">
      <div className="terminal-panel-header">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-bold">BTC/USDT</span>
          <span className={`text-lg font-bold ${priceChange >= 0 ? 'price-positive' : 'price-negative'}`} data-testid="text-chart-price">
            ${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className={`text-xs ${priceChange >= 0 ? 'price-positive' : 'price-negative'}`} data-testid="text-chart-change">
            {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)} ({priceChangePercent.toFixed(2)}%)
          </span>
        </div>
        <div className="flex items-center gap-1 flex-wrap">
          {timeframes.map(tf => (
            <Button
              key={tf}
              size="sm"
              variant={selectedTimeframe === tf ? "default" : "ghost"}
              className="text-xs"
              onClick={() => setSelectedTimeframe(tf)}
              data-testid={`button-timeframe-${tf}`}
            >
              {tf}
            </Button>
          ))}
        </div>
      </div>
      
      <div className="flex-1 p-2 min-h-0">
        <svg width="100%" height="100%" viewBox="0 0 800 400" preserveAspectRatio="none">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="hsl(var(--border))" strokeWidth="0.5" opacity="0.3" />
            </pattern>
          </defs>
          
          <rect width="800" height="400" fill="url(#grid)" />
          
          {(() => {
            const chartWidth = 800 - chartPadding.left - chartPadding.right;
            const chartHeight = 400 - chartPadding.top - chartPadding.bottom - volumeHeight;
            const candleWidth = chartWidth / data.length;
            
            const scaleY = (value: number) => {
              return chartPadding.top + chartHeight - ((value - priceMin + pricePadding) / (priceRange + pricePadding * 2)) * chartHeight;
            };
            
            const scaleVolume = (value: number) => {
              return volumeHeight - (value / volumeMax) * volumeHeight;
            };
            
            return (
              <>
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                  const y = chartPadding.top + chartHeight * ratio;
                  const price = priceMax - priceRange * ratio;
                  return (
                    <g key={i}>
                      <line
                        x1={chartPadding.left}
                        y1={y}
                        x2={800 - chartPadding.right}
                        y2={y}
                        stroke="hsl(var(--border))"
                        strokeWidth="0.5"
                        strokeDasharray="4 4"
                        opacity="0.5"
                      />
                      <text
                        x={800 - chartPadding.right + 5}
                        y={y + 4}
                        fill="hsl(var(--muted-foreground))"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        ${price.toFixed(0)}
                      </text>
                    </g>
                  );
                })}
                
                {data.map((candle, i) => (
                  <Candle
                    key={i}
                    x={chartPadding.left + i * candleWidth}
                    y={0}
                    width={candleWidth}
                    open={candle.open}
                    high={candle.high}
                    low={candle.low}
                    close={candle.close}
                    scaleY={scaleY}
                  />
                ))}
                
                <line
                  x1={chartPadding.left}
                  y1={scaleY(currentPrice)}
                  x2={800 - chartPadding.right}
                  y2={scaleY(currentPrice)}
                  stroke="hsl(var(--terminal-yellow))"
                  strokeWidth="1"
                  strokeDasharray="5 3"
                />
                <rect
                  x={800 - chartPadding.right}
                  y={scaleY(currentPrice) - 8}
                  width="50"
                  height="16"
                  fill="hsl(var(--terminal-yellow))"
                  rx="2"
                />
                <text
                  x={800 - chartPadding.right + 25}
                  y={scaleY(currentPrice) + 4}
                  fill="hsl(var(--background))"
                  fontSize="9"
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  {currentPrice.toFixed(0)}
                </text>
                
                <g transform={`translate(0, ${400 - volumeHeight - chartPadding.bottom + 5})`}>
                  {data.map((candle, i) => {
                    const isBullish = candle.close >= candle.open;
                    return (
                      <rect
                        key={i}
                        x={chartPadding.left + i * candleWidth + candleWidth * 0.15}
                        y={scaleVolume(candle.volume)}
                        width={candleWidth * 0.7}
                        height={volumeHeight - scaleVolume(candle.volume)}
                        fill={isBullish ? "hsl(var(--terminal-green))" : "hsl(var(--terminal-red))"}
                        opacity="0.4"
                      />
                    );
                  })}
                </g>
              </>
            );
          })()}
        </svg>
      </div>
    </div>
  );
}
