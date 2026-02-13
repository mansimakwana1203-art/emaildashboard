import { getSalesFunnelData } from "@/data/mockCrmData";
import { cn } from "@/lib/utils";

const funnelColors = [
  'bg-blue-500',
  'bg-indigo-500',
  'bg-purple-500',
  'bg-amber-500',
  'bg-orange-500',
  'bg-emerald-500',
];

export function SalesFunnel() {
  const data = getSalesFunnelData();
  const maxCount = Math.max(...data.map(d => d.count));

  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold">Sales Funnel</h3>
        <p className="text-sm text-muted-foreground">Pipeline stages overview</p>
      </div>

      <div className="space-y-3">
        {data.map((item, index) => {
          const widthPercent = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
          return (
            <div key={item.stage} className="group">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium">{item.stage}</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">
                    {item.count} leads
                  </span>
                  <span className="text-sm font-semibold text-primary">
                    ${item.value.toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="h-8 w-full rounded-lg bg-muted/50 overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-lg transition-all duration-500 group-hover:opacity-80",
                    funnelColors[index]
                  )}
                  style={{ width: `${Math.max(widthPercent, 5)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 pt-4 border-t">
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Total Pipeline Value</span>
          <span className="text-lg font-bold text-primary">
            ${data.reduce((sum, d) => sum + d.value, 0).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}
