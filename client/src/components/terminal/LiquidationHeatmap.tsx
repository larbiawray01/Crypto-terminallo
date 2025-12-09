import { useMemo } from "react";

interface HeatmapCell {
  price: number;
  leverage: number;
  intensity: number;
  type: "long" | "short";
}

function generateHeatmapData(): HeatmapCell[] {
  const cells: HeatmapCell[] = [];
  const currentPrice = 97475;
  const leverages = [5, 10, 25, 50, 100];
  
  for (let priceOffset = -3000; priceOffset <= 3000; priceOffset += 200) {
    const price = currentPrice + priceOffset;
    const type = priceOffset < 0 ? "long" : "short";
    
    for (const leverage of leverages) {
      const distanceFactor = Math.abs(priceOffset) / 3000;
      const leverageFactor = leverage / 100;
      const baseIntensity = Math.random() * 0.6 + 0.1;
      const intensity = baseIntensity * (1 - distanceFactor * 0.5) * (leverageFactor + 0.3);
      
      cells.push({
        price,
        leverage,
        intensity: Math.min(intensity, 1),
        type,
      });
    }
  }
  
  return cells;
}

export function LiquidationHeatmap() {
  const data = useMemo(() => generateHeatmapData(), []);
  const currentPrice = 97475;
  
  const priceRange = {
    min: Math.min(...data.map(d => d.price)),
    max: Math.max(...data.map(d => d.price)),
  };
  
  const leverages = [5, 10, 25, 50, 100];
  const priceSteps = Array.from(new Set(data.map(d => d.price))).sort((a, b) => b - a);
  
  const getColor = (intensity: number, type: "long" | "short") => {
    if (type === "long") {
      const r = Math.floor(34 + intensity * 200);
      const g = Math.floor(197 - intensity * 100);
      const b = Math.floor(94 - intensity * 50);
      return `rgb(${r}, ${g}, ${b})`;
    } else {
      const r = Math.floor(239);
      const g = Math.floor(68 - intensity * 40);
      const b = Math.floor(68 - intensity * 40);
      return `rgb(${r}, ${g}, ${b})`;
    }
  };
  
  const getCellData = (price: number, leverage: number) => {
    return data.find(d => d.price === price && d.leverage === leverage);
  };
  
  return (
    <div className="terminal-panel h-full flex flex-col" data-testid="panel-liquidation-heatmap">
      <div className="terminal-panel-header">
        <span>Liquidation Heatmap</span>
        <div className="flex items-center gap-2 text-[10px]">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm bg-[hsl(var(--terminal-green))]" />
            Longs
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm bg-[hsl(var(--terminal-red))]" />
            Shorts
          </span>
        </div>
      </div>
      
      <div className="flex-1 p-2 overflow-auto terminal-scroll">
        <div className="text-[10px] text-muted-foreground mb-2 flex justify-between gap-2">
          <span>Price Level</span>
          <div className="flex gap-2">
            {leverages.map(lev => (
              <span key={lev} className="w-8 text-center">{lev}x</span>
            ))}
          </div>
        </div>
        
        <div className="space-y-0.5">
          {priceSteps.map((price, rowIdx) => {
            const isCurrentPrice = Math.abs(price - currentPrice) < 100;
            
            return (
              <div
                key={rowIdx}
                className={`flex items-center justify-between gap-2 text-[10px] py-0.5 ${
                  isCurrentPrice ? 'bg-muted/50 rounded' : ''
                }`}
                data-testid={`heatmap-row-${rowIdx}`}
              >
                <span className={`font-mono w-16 ${isCurrentPrice ? 'text-[hsl(var(--terminal-yellow))] font-bold' : 'text-muted-foreground'}`}>
                  ${price.toLocaleString()}
                </span>
                <div className="flex gap-0.5">
                  {leverages.map(leverage => {
                    const cell = getCellData(price, leverage);
                    if (!cell) return <div key={leverage} className="w-8 h-5 bg-muted/20 rounded-sm" />;
                    
                    return (
                      <div
                        key={leverage}
                        className="w-8 h-5 rounded-sm transition-colors"
                        style={{
                          backgroundColor: getColor(cell.intensity, cell.type),
                          opacity: 0.3 + cell.intensity * 0.7,
                        }}
                        title={`${cell.type === 'long' ? 'Long' : 'Short'} liquidations at $${price.toLocaleString()} with ${leverage}x leverage`}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="mt-3 pt-2 border-t border-border">
          <div className="flex justify-between gap-2 text-[10px] text-muted-foreground">
            <span>Intensity Legend:</span>
            <div className="flex items-center gap-1">
              <span>Low</span>
              <div className="flex">
                {[0.1, 0.3, 0.5, 0.7, 0.9].map((intensity, i) => (
                  <div
                    key={i}
                    className="w-4 h-3"
                    style={{ backgroundColor: getColor(intensity, "long") }}
                  />
                ))}
              </div>
              <span>High</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
