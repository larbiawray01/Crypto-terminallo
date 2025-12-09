import { Bitcoin, TrendingUp, Activity, Zap } from "lucide-react";

interface LoadingScreenProps {
  isLoading: boolean;
}

export function LoadingScreen({ isLoading }: LoadingScreenProps) {
  if (!isLoading) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-background"
      data-testid="loading-screen"
    >
      <div className="flex flex-col items-center gap-6">
        <div className="relative">
          <div className="w-20 h-20 rounded-full border-4 border-[hsl(var(--terminal-green)/0.2)] flex items-center justify-center">
            <Bitcoin className="w-10 h-10 text-[hsl(var(--terminal-green))] animate-pulse" />
          </div>
          <div className="absolute inset-0 w-20 h-20 rounded-full border-4 border-transparent border-t-[hsl(var(--terminal-green))] animate-spin" />
        </div>
        
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-foreground">CryptoTerminal</h1>
          <p className="text-sm text-muted-foreground">Professional Bitcoin Trading Analytics</p>
        </div>
        
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-[hsl(var(--terminal-green))]" />
            <span>Loading markets...</span>
          </div>
          <div className="flex items-center gap-1">
            <Activity className="w-3 h-3 text-[hsl(var(--terminal-yellow))]" />
            <span>Connecting feeds...</span>
          </div>
          <div className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-[hsl(var(--terminal-cyan))]" />
            <span>Syncing data...</span>
          </div>
        </div>
        
        <div className="w-48 h-1 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-[hsl(var(--terminal-green))] rounded-full animate-loading-bar" />
        </div>
      </div>
    </div>
  );
}
