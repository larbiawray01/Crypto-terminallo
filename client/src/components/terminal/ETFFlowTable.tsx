import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface ETFFlowData {
  date: string;
  ibit: number;
  arkb: number;
  bitb: number;
  brrr: number;
  btco: number;
  btcw: number;
  ezbc: number;
  fbtc: number;
  total: number;
}

const mockFlowData: ETFFlowData[] = [
  { date: "Dec 09", ibit: 145.2, arkb: 32.1, bitb: -12.5, brrr: 8.4, btco: 5.2, btcw: -2.1, ezbc: 3.8, fbtc: 28.6, total: 208.7 },
  { date: "Dec 06", ibit: -23.4, arkb: 15.8, bitb: 8.2, brrr: -4.2, btco: 12.3, btcw: 1.5, ezbc: -5.2, fbtc: 42.1, total: 47.1 },
  { date: "Dec 05", ibit: 312.5, arkb: 85.2, bitb: 24.3, brrr: 12.1, btco: -8.4, btcw: 4.2, ezbc: 15.6, fbtc: 56.8, total: 502.3 },
  { date: "Dec 04", ibit: 89.4, arkb: -12.3, bitb: 5.6, brrr: 2.8, btco: 3.1, btcw: -1.2, ezbc: 8.4, fbtc: -15.2, total: 80.6 },
  { date: "Dec 03", ibit: 156.8, arkb: 42.5, bitb: 18.9, brrr: -6.5, btco: 9.8, btcw: 2.4, ezbc: -3.2, fbtc: 35.4, total: 256.1 },
  { date: "Dec 02", ibit: -45.2, arkb: -28.4, bitb: -8.6, brrr: 4.2, btco: -2.5, btcw: 0.8, ezbc: 1.2, fbtc: -22.8, total: -101.3 },
  { date: "Nov 29", ibit: 234.6, arkb: 56.8, bitb: 32.4, brrr: 15.2, btco: 18.4, btcw: 5.6, ezbc: 12.8, fbtc: 68.4, total: 444.2 },
];

function FlowCell({ value }: { value: number }) {
  const isPositive = value >= 0;
  return (
    <span className={`font-mono text-xs ${isPositive ? 'flow-positive' : 'flow-negative'}`}>
      {isPositive ? '+' : ''}{value.toFixed(1)}
    </span>
  );
}

export function ETFFlowTable() {
  return (
    <div className="terminal-panel h-full flex flex-col" data-testid="panel-etf-flows">
      <div className="terminal-panel-header">
        <span>Bitcoin ETF Flows</span>
        <span className="text-xs">(Millions USD)</span>
      </div>
      
      <ScrollArea className="flex-1 terminal-scroll">
        <Table>
          <TableHeader>
            <TableRow className="border-border">
              <TableHead className="h-8 text-xs">DATE</TableHead>
              <TableHead className="h-8 text-xs text-right">IBIT</TableHead>
              <TableHead className="h-8 text-xs text-right">ARKB</TableHead>
              <TableHead className="h-8 text-xs text-right">BITB</TableHead>
              <TableHead className="h-8 text-xs text-right">BRRR</TableHead>
              <TableHead className="h-8 text-xs text-right">BTCO</TableHead>
              <TableHead className="h-8 text-xs text-right">BTCW</TableHead>
              <TableHead className="h-8 text-xs text-right">EZBC</TableHead>
              <TableHead className="h-8 text-xs text-right">FBTC</TableHead>
              <TableHead className="h-8 text-xs text-right font-bold">NET</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockFlowData.map((row, i) => (
              <TableRow key={i} className="border-border" data-testid={`row-etf-${i}`}>
                <TableCell className="py-1 text-xs text-muted-foreground">{row.date}</TableCell>
                <TableCell className="py-1 text-right"><FlowCell value={row.ibit} /></TableCell>
                <TableCell className="py-1 text-right"><FlowCell value={row.arkb} /></TableCell>
                <TableCell className="py-1 text-right"><FlowCell value={row.bitb} /></TableCell>
                <TableCell className="py-1 text-right"><FlowCell value={row.brrr} /></TableCell>
                <TableCell className="py-1 text-right"><FlowCell value={row.btco} /></TableCell>
                <TableCell className="py-1 text-right"><FlowCell value={row.btcw} /></TableCell>
                <TableCell className="py-1 text-right"><FlowCell value={row.ezbc} /></TableCell>
                <TableCell className="py-1 text-right"><FlowCell value={row.fbtc} /></TableCell>
                <TableCell className="py-1 text-right font-bold">
                  <FlowCell value={row.total} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
      
      <div className="border-t border-border px-3 py-2 flex justify-between gap-2 text-xs">
        <span className="text-muted-foreground">7D Net Flow:</span>
        <span className="font-bold flow-positive">+$1,437.7M</span>
      </div>
    </div>
  );
}
