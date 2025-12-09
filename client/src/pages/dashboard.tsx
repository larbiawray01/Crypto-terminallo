import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, Plus } from "lucide-react";
import { useState, useEffect } from "react";

interface CryptoPrice {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  marketCap: number;
  volume24h: number;
}

export default function Dashboard() {
  const [cryptos, setCryptos] = useState<CryptoPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [watchlist, setWatchlist] = useState<string[]>([]);

  useEffect(() => {
    fetchMarketData();
    const interval = setInterval(fetchMarketData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchMarketData = async () => {
    try {
      setLoading(true);
      const ids = "bitcoin,ethereum,binancecoin,cardano,ripple";
      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true`
      );
      const data = await response.json();

      const cryptoData: CryptoPrice[] = [
        {
          symbol: "BTC",
          name: "Bitcoin",
          price: data.bitcoin?.usd || 0,
          change24h: data.bitcoin?.usd_24h_change || 0,
          marketCap: data.bitcoin?.usd_market_cap || 0,
          volume24h: data.bitcoin?.usd_24h_vol || 0,
        },
        {
          symbol: "ETH",
          name: "Ethereum",
          price: data.ethereum?.usd || 0,
          change24h: data.ethereum?.usd_24h_change || 0,
          marketCap: data.ethereum?.usd_market_cap || 0,
          volume24h: data.ethereum?.usd_24h_vol || 0,
        },
        {
          symbol: "BNB",
          name: "Binance Coin",
          price: data.binancecoin?.usd || 0,
          change24h: data.binancecoin?.usd_24h_change || 0,
          marketCap: data.binancecoin?.usd_market_cap || 0,
          volume24h: data.binancecoin?.usd_24h_vol || 0,
        },
        {
          symbol: "ADA",
          name: "Cardano",
          price: data.cardano?.usd || 0,
          change24h: data.cardano?.usd_24h_change || 0,
          marketCap: data.cardano?.usd_market_cap || 0,
          volume24h: data.cardano?.usd_24h_vol || 0,
        },
        {
          symbol: "XRP",
          name: "Ripple",
          price: data.ripple?.usd || 0,
          change24h: data.ripple?.usd_24h_change || 0,
          marketCap: data.ripple?.usd_market_cap || 0,
          volume24h: data.ripple?.usd_24h_vol || 0,
        },
      ];

      setCryptos(cryptoData);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch market data:", error);
      setLoading(false);
    }
  };

  const toggleWatchlist = (symbol: string) => {
    setWatchlist((prev) =>
      prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol]
    );
  };

  return (
    <div className="h-screen overflow-auto bg-background">
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" data-testid="text-dashboard-title">
            Crypto Analytics Dashboard
          </h1>
          <p className="text-muted-foreground">
            Real-time market data and portfolio tracking
          </p>
        </div>

        {/* Market Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {cryptos.map((crypto) => (
            <Card
              key={crypto.symbol}
              className="p-4 hover-elevate"
              data-testid={`card-crypto-${crypto.symbol}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-lg">{crypto.name}</h3>
                  <p className="text-sm text-muted-foreground">{crypto.symbol}</p>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => toggleWatchlist(crypto.symbol)}
                  data-testid={`button-watchlist-${crypto.symbol}`}
                  className="toggle-elevate"
                  style={{
                    ...(!watchlist.includes(crypto.symbol) && {
                      opacity: 0.6,
                    }),
                  }}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-2xl font-bold" data-testid={`text-price-${crypto.symbol}`}>
                    ${crypto.price.toFixed(crypto.price < 10 ? 4 : 2)}
                  </p>
                  <Badge
                    variant={crypto.change24h >= 0 ? "default" : "destructive"}
                    className="mt-2"
                    data-testid={`badge-change-${crypto.symbol}`}
                  >
                    {crypto.change24h >= 0 ? (
                      <TrendingUp className="w-3 h-3 mr-1" />
                    ) : (
                      <TrendingDown className="w-3 h-3 mr-1" />
                    )}
                    {crypto.change24h.toFixed(2)}%
                  </Badge>
                </div>

                <div className="text-xs text-muted-foreground space-y-1">
                  <p>
                    Market Cap: ${(crypto.marketCap / 1e9).toFixed(2)}B
                  </p>
                  <p>
                    24h Volume: ${(crypto.volume24h / 1e9).toFixed(2)}B
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Watchlist */}
        {watchlist.length > 0 && (
          <Card className="p-6" data-testid="card-watchlist">
            <h2 className="text-2xl font-bold mb-4">My Watchlist</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cryptos
                .filter((c) => watchlist.includes(c.symbol))
                .map((crypto) => (
                  <div
                    key={crypto.symbol}
                    className="flex items-center justify-between p-3 bg-card border border-border rounded-md"
                    data-testid={`row-watchlist-${crypto.symbol}`}
                  >
                    <div>
                      <p className="font-semibold">{crypto.name}</p>
                      <p className="text-sm text-muted-foreground">
                        ${crypto.price.toFixed(crypto.price < 10 ? 4 : 2)}
                      </p>
                    </div>
                    <Badge variant={crypto.change24h >= 0 ? "default" : "destructive"}>
                      {crypto.change24h.toFixed(2)}%
                    </Badge>
                  </div>
                ))}
            </div>
          </Card>
        )}

        {loading && <p className="text-center text-muted-foreground">Loading market data...</p>}
      </div>
    </div>
  );
}
