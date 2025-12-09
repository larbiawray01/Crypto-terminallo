interface VolumeLevel {
  price: number;
  volume: number;
  isPOC: boolean;
}

const mockVolumeLevels: VolumeLevel[] = [
  { price: 98000, volume: 45000, isPOC: false },
  { price: 97900, volume: 62000, isPOC: false },
  { price: 97800, volume: 78000, isPOC: false },
  { price: 97700, volume: 95000, isPOC: false },
  { price: 97600, volume: 125000, isPOC: false },
  { price: 97500, volume: 180000, isPOC: true },
  { price: 97400, volume: 145000, isPOC: false },
  { price: 97300, volume: 98000, isPOC: false },
  { price: 97200, volume: 72000, isPOC: false },
  { price: 97100, volume: 55000, isPOC: false },
  { price: 97000, volume: 42000, isPOC: false },
  { price: 96900, volume: 35000, isPOC: false },
];

const maxVolume = Math.max(...mockVolumeLevels.map(l => l.volume));

export function VolumeProfile() {
  return (
    <div className="terminal-panel h-full flex flex-col" data-testid="panel-volume-profile">
      <div className="terminal-panel-header">
        <span>Volume Profile</span>
        <span className="text-xs">VPVR</span>
      </div>
      
      <div className="flex-1 p-2 flex flex-col gap-0.5">
        {mockVolumeLevels.map((level, i) => (
          <div
            key={i}
            className="flex items-center gap-2 text-xs"
            data-testid={`row-volume-${i}`}
          >
            <span className="w-16 text-right font-mono text-muted-foreground">
              ${(level.price / 1000).toFixed(1)}K
            </span>
            <div className="flex-1 h-4 bg-muted/30 rounded-sm relative">
              <div
                className={`h-full rounded-sm transition-all ${
                  level.isPOC 
                    ? 'bg-[hsl(var(--terminal-yellow))]' 
                    : 'bg-[hsl(var(--terminal-blue)/0.6)]'
                }`}
                style={{ width: `${(level.volume / maxVolume) * 100}%` }}
              />
              {level.isPOC && (
                <span className="absolute right-1 top-0 bottom-0 flex items-center text-[10px] font-bold text-[hsl(var(--terminal-yellow))]">
                  POC
                </span>
              )}
            </div>
            <span className="w-16 font-mono text-muted-foreground">
              {(level.volume / 1000).toFixed(0)}K
            </span>
          </div>
        ))}
      </div>
      
      <div className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
        <div className="flex justify-between gap-2">
          <span>Value Area High: $97,800</span>
          <span>Value Area Low: $97,200</span>
        </div>
      </div>
    </div>
  );
}
