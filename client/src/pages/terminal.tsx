import { useState, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Flame, TrendingUp, Brain, Activity, BarChart3, Building2, Bitcoin, Wifi, WifiOff, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OrderBook } from "@/components/terminal/OrderBook";
import { DomLadder } from "@/components/terminal/DomLadder";
import { VolumeProfile } from "@/components/terminal/VolumeProfile";
import { ETFFlowTable } from "@/components/terminal/ETFFlowTable";
import { LiquidationLevels } from "@/components/terminal/LiquidationLevels";
import { LiquidationHeatmap } from "@/components/terminal/LiquidationHeatmap";
import { PriceChart } from "@/components/terminal/PriceChart";
import { LoadingScreen } from "@/components/terminal/LoadingScreen";
import { useBinanceWebSocket } from "@/hooks/useBinanceWebSocket";

interface MenuItem {
  label: string;
  isPro?: boolean;
}

interface MenuCategory {
  title: string;
  icon: typeof Flame;
  items: MenuItem[];
}

const menuCategories: MenuCategory[] = [
  {
    title: "Heatmaps & SuperChart",
    icon: Flame,
    items: [
      { label: "Liquidation Heatmap", isPro: true },
      { label: "Liquidation Map", isPro: true },
      { label: "Price Visit Frequency" },
      { label: "CounterFlow SuperChart", isPro: true },
    ],
  },
  {
    title: "Market Cycles & Comparisons",
    icon: TrendingUp,
    items: [
      { label: "Low-to-Low" },
      { label: "After Halving" },
      { label: "Halving Cycles" },
      { label: "Bull Market Drawdowns", isPro: true },
    ],
  },
  {
    title: "Sentiment & Behavioral",
    icon: Brain,
    items: [
      { label: "Fear & Greed Index" },
      { label: "Google Trends", isPro: true },
      { label: "NUPL" },
      { label: "MVRV" },
      { label: "Bitcoin Dominance" },
    ],
  },
  {
    title: "Volatility & Risk Metrics",
    icon: Activity,
    items: [
      { label: "Daily Change %" },
      { label: "Drawdown from ATH" },
      { label: "Price Volatility" },
      { label: "Mayer Multiple" },
    ],
  },
  {
    title: "Derivative Metrics",
    icon: BarChart3,
    items: [
      { label: "Funding Rate", isPro: true },
      { label: "Open Interest", isPro: true },
      { label: "Net Shorts", isPro: true },
      { label: "Net Longs", isPro: true },
      { label: "Liquidations" },
      { label: "Long/Short Ratio", isPro: true },
    ],
  },
  {
    title: "Treasuries",
    icon: Building2,
    items: [
      { label: "Spot ETFs Overview" },
      { label: "MicroStrategy Charts" },
      { label: "Bitcoin Companies" },
    ],
  },
];

function SidebarMenuItem({ item, index }: { item: MenuItem; index: number }) {
  return (
    <button
      className="sidebar-menu-item w-full text-left"
      data-testid={`menu-item-${index}`}
    >
      <span className="flex-1">{item.label}</span>
      {item.isPro && <span className="pro-badge">PRO</span>}
    </button>
  );
}

function SidebarCategory({ category, defaultOpen = false }: { category: MenuCategory; defaultOpen?: boolean }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const Icon = category.icon;
  
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger className="accordion-menu-trigger" data-testid={`category-${category.title.replace(/\s+/g, '-').toLowerCase()}`}>
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4" />
          <span>{category.title}</span>
        </div>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="pl-6 py-1 space-y-0.5">
          {category.items.map((item, i) => (
            <SidebarMenuItem key={i} item={item} index={i} />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export default function Terminal() {
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const { 
    currentPrice, 
    priceChange24h, 
    orderBook, 
    klines, 
    isConnected,
    lastTrade,
    hasInitialData
  } = useBinanceWebSocket();

  useEffect(() => {
    if (hasInitialData) {
      setIsLoading(false);
    }
  }, [hasInitialData]);

  const displayPrice = currentPrice > 0 ? currentPrice : 97475.00;
  const displayChange = currentPrice > 0 ? priceChange24h : 2.34;

  return (
    <>
      <LoadingScreen isLoading={isLoading} />
      
      <div className="h-screen flex bg-background" data-testid="page-terminal">
        <div 
          className={`fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity ${sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          onClick={() => setSidebarOpen(false)}
        />
        
        <aside className={`fixed lg:relative w-64 h-full border-r border-border bg-sidebar flex flex-col z-50 transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="p-4 border-b border-border flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bitcoin className="w-6 h-6 text-[hsl(var(--terminal-green))]" />
              <h1 className="text-lg font-bold">CryptoTerminal</h1>
            </div>
            <Button 
              size="icon" 
              variant="ghost" 
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
              data-testid="button-close-sidebar"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <ScrollArea className="flex-1 terminal-scroll">
            <div className="p-2 space-y-1">
              {menuCategories.map((category, i) => (
                <SidebarCategory 
                  key={i} 
                  category={category} 
                  defaultOpen={i === 0}
                />
              ))}
            </div>
          </ScrollArea>
          
          <div className="p-3 border-t border-border">
            <div className="text-xs text-muted-foreground space-y-1">
              <div className="flex justify-between gap-2">
                <span>BTC Price:</span>
                <span className={`font-mono ${displayChange >= 0 ? 'text-[hsl(var(--terminal-green))]' : 'text-[hsl(var(--terminal-red))]'}`} data-testid="text-sidebar-price">
                  ${displayPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span>24h Change:</span>
                <span className={`font-mono ${displayChange >= 0 ? 'text-[hsl(var(--terminal-green))]' : 'text-[hsl(var(--terminal-red))]'}`} data-testid="text-sidebar-change">
                  {displayChange >= 0 ? '+' : ''}{displayChange.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>
        </aside>
      
        <main className="flex-1 flex flex-col overflow-hidden lg:ml-0">
          <header className="h-12 border-b border-border px-4 flex items-center justify-between gap-4 bg-card">
            <div className="flex items-center gap-4">
              <Button 
                size="icon" 
                variant="ghost" 
                className="lg:hidden"
                onClick={() => setSidebarOpen(true)}
                data-testid="button-open-sidebar"
              >
                <Menu className="w-4 h-4" />
              </Button>
              <span className="text-sm text-muted-foreground hidden sm:inline">Dashboard</span>
              <div className="flex items-center gap-2 text-xs" data-testid="status-connection">
                {isConnected ? (
                  <>
                    <Wifi className="w-3 h-3 text-[hsl(var(--terminal-green))]" />
                    <span className="w-2 h-2 rounded-full bg-[hsl(var(--terminal-green))] animate-pulse" />
                    <span className="text-muted-foreground">Live</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3 h-3 text-[hsl(var(--terminal-red))]" />
                    <span className="text-muted-foreground">Connecting...</span>
                  </>
                )}
              </div>
            </div>
          <div className="flex items-center gap-3 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">BTC Dominance:</span>
              <span>57.2%</span>
            </div>
            <div className="h-4 w-px bg-border" />
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Fear & Greed:</span>
              <span className="text-[hsl(var(--terminal-green))]">73 (Greed)</span>
            </div>
            <div className="h-4 w-px bg-border" />
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Funding:</span>
              <span className="text-[hsl(var(--terminal-green))]">+0.0145%</span>
            </div>
          </div>
        </header>
        
        <div className="flex-1 p-3 overflow-auto terminal-scroll">
          <div className="grid grid-cols-12 gap-3 h-full min-h-[800px]">
            <div className="col-span-8 row-span-2 min-h-[400px]">
              <PriceChart liveKlines={klines} currentPrice={displayPrice} />
            </div>
            
            <div className="col-span-2 row-span-2 min-h-[400px]">
              <OrderBook liveData={orderBook} currentPrice={displayPrice} />
            </div>
            
            <div className="col-span-2 row-span-2 min-h-[400px]">
              <DomLadder liveData={orderBook} />
            </div>
            
            <div className="col-span-4 min-h-[300px]">
              <ETFFlowTable />
            </div>
            
            <div className="col-span-3 min-h-[300px]">
              <VolumeProfile />
            </div>
            
            <div className="col-span-3 min-h-[300px]">
              <LiquidationLevels />
            </div>
            
            <div className="col-span-2 min-h-[300px]">
              <LiquidationHeatmap />
            </div>
            
            <div className="col-span-10 terminal-panel p-3" data-testid="panel-market-stats">
              <div className="terminal-panel-header mb-3 px-0 border-0">
                <span>Market Stats</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Open Interest</span>
                  <span className="font-mono">$18.2B</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">24h Volume</span>
                  <span className="font-mono">$42.8B</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Long/Short</span>
                  <span className="font-mono text-[hsl(var(--terminal-green))]">52/48</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">24h Liquidations</span>
                  <span className="font-mono text-[hsl(var(--terminal-red))]">$156M</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Market Cap</span>
                  <span className="font-mono">$1.92T</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        </main>
      </div>
    </>
  );
}
