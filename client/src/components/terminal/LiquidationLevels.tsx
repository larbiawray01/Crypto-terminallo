interface LiquidationLevel {
  price: number;
  amount: number;
  type: 'long' | 'short';
}

const mockLiquidations: LiquidationLevel[] = [
  { price: 100000, amount: 245000000, type: 'short' },
  { price: 99500, amount: 180000000, type: 'short' },
  { price: 99000, amount: 320000000, type: 'short' },
  { price: 98500, amount: 150000000, type: 'short' },
  { price: 98000, amount: 420000000, type: 'short' },
  { price: 96500, amount: 380000000, type: 'long' },
  { price: 96000, amount: 290000000, type: 'long' },
  { price: 95500, amount: 520000000, type: 'long' },
  { price: 95000, amount: 180000000, type: 'long' },
  { price: 94500, amount: 340000000, type: 'long' },
];

const maxAmount = Math.max(...mockLiquidations.map(l => l.amount));

export function LiquidationLevels() {
  const shortLiqs = mockLiquidations.filter(l => l.type === 'short').sort((a, b) => b.price - a.price);
  const longLiqs = mockLiquidations.filter(l => l.type === 'long').sort((a, b) => b.price - a.price);
  
  const totalShorts = shortLiqs.reduce((sum, l) => sum + l.amount, 0);
  const totalLongs = longLiqs.reduce((sum, l) => sum + l.amount, 0);
  
  return (
    <div className="terminal-panel h-full flex flex-col" data-testid="panel-liquidations">
      <div className="terminal-panel-header">
        <span>Liquidation Levels</span>
        <span className="pro-badge">PRO</span>
      </div>
      
      <div className="flex-1 p-2 flex flex-col gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2 text-xs">
            <span className="text-[hsl(var(--terminal-red))] font-medium">Short Liquidations</span>
            <span className="text-muted-foreground">${(totalShorts / 1e9).toFixed(2)}B</span>
          </div>
          <div className="space-y-1">
            {shortLiqs.map((level, i) => (
              <div key={i} className="flex items-center gap-2 text-xs" data-testid={`row-liq-short-${i}`}>
                <span className="w-16 font-mono text-muted-foreground">
                  ${(level.price / 1000).toFixed(1)}K
                </span>
                <div className="flex-1 h-3 bg-muted/30 rounded-sm">
                  <div
                    className="h-full bg-[hsl(var(--terminal-red)/0.7)] rounded-sm"
                    style={{ width: `${(level.amount / maxAmount) * 100}%` }}
                  />
                </div>
                <span className="w-14 text-right font-mono text-[hsl(var(--terminal-red))]">
                  ${(level.amount / 1e6).toFixed(0)}M
                </span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="border-t border-border pt-3">
          <div className="flex items-center justify-between gap-2 mb-2 text-xs">
            <span className="text-[hsl(var(--terminal-green))] font-medium">Long Liquidations</span>
            <span className="text-muted-foreground">${(totalLongs / 1e9).toFixed(2)}B</span>
          </div>
          <div className="space-y-1">
            {longLiqs.map((level, i) => (
              <div key={i} className="flex items-center gap-2 text-xs" data-testid={`row-liq-long-${i}`}>
                <span className="w-16 font-mono text-muted-foreground">
                  ${(level.price / 1000).toFixed(1)}K
                </span>
                <div className="flex-1 h-3 bg-muted/30 rounded-sm">
                  <div
                    className="h-full bg-[hsl(var(--terminal-green)/0.7)] rounded-sm"
                    style={{ width: `${(level.amount / maxAmount) * 100}%` }}
                  />
                </div>
                <span className="w-14 text-right font-mono text-[hsl(var(--terminal-green))]">
                  ${(level.amount / 1e6).toFixed(0)}M
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
        <div className="flex justify-between gap-2">
          <span>Current: $97,475</span>
          <span>Next Short Liq: $98,000</span>
        </div>
      </div>
    </div>
  );
}
