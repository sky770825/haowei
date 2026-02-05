import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const statusBadgeVariants = cva(
  "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        // 報價狀態
        draft: "bg-muted text-muted-foreground",
        pending: "bg-warning/10 text-warning border border-warning/20",
        approved: "bg-success/10 text-success border border-success/20",
        rejected: "bg-destructive/10 text-destructive border border-destructive/20",
        
        // 訂單狀態
        new: "bg-info/10 text-info border border-info/20",
        confirmed: "bg-primary/10 text-primary border border-primary/20",
        inProgress: "bg-accent/10 text-accent border border-accent/20",
        completed: "bg-success/10 text-success border border-success/20",
        cancelled: "bg-muted text-muted-foreground",
        
        // 工單狀態
        scheduled: "bg-info/10 text-info border border-info/20",
        dispatched: "bg-warning/10 text-warning border border-warning/20",
        onSite: "bg-accent/10 text-accent border border-accent/20",
        done: "bg-success/10 text-success border border-success/20",
        
        // 付款狀態
        unpaid: "bg-destructive/10 text-destructive border border-destructive/20",
        partial: "bg-warning/10 text-warning border border-warning/20",
        paid: "bg-success/10 text-success border border-success/20",
        
        // 庫存狀態
        inStock: "bg-success/10 text-success border border-success/20",
        lowStock: "bg-warning/10 text-warning border border-warning/20",
        outOfStock: "bg-destructive/10 text-destructive border border-destructive/20",
      },
      size: {
        sm: "text-xs px-2 py-0.5",
        md: "text-xs px-2.5 py-1",
        lg: "text-sm px-3 py-1.5",
      },
    },
    defaultVariants: {
      variant: "draft",
      size: "md",
    },
  }
);

interface StatusBadgeProps extends VariantProps<typeof statusBadgeVariants> {
  children: React.ReactNode;
  className?: string;
  dot?: boolean;
}

export function StatusBadge({ children, variant, size, className, dot = true }: StatusBadgeProps) {
  return (
    <span className={cn(statusBadgeVariants({ variant, size }), className)}>
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      )}
      {children}
    </span>
  );
}

// 狀態標籤映射
export const quoteStatusLabels: Record<string, { label: string; variant: StatusBadgeProps["variant"] }> = {
  draft: { label: "草稿", variant: "draft" },
  pending: { label: "待審核", variant: "pending" },
  approved: { label: "已核准", variant: "approved" },
  rejected: { label: "已拒絕", variant: "rejected" },
};

export const orderStatusLabels: Record<string, { label: string; variant: StatusBadgeProps["variant"] }> = {
  new: { label: "新訂單", variant: "new" },
  confirmed: { label: "已確認", variant: "confirmed" },
  inProgress: { label: "進行中", variant: "inProgress" },
  completed: { label: "已完成", variant: "completed" },
  cancelled: { label: "已取消", variant: "cancelled" },
};

export const workOrderStatusLabels: Record<string, { label: string; variant: StatusBadgeProps["variant"] }> = {
  scheduled: { label: "已排程", variant: "scheduled" },
  dispatched: { label: "已派工", variant: "dispatched" },
  onSite: { label: "施工中", variant: "onSite" },
  done: { label: "已完工", variant: "done" },
};

export const paymentStatusLabels: Record<string, { label: string; variant: StatusBadgeProps["variant"] }> = {
  unpaid: { label: "未付款", variant: "unpaid" },
  partial: { label: "部分付款", variant: "partial" },
  paid: { label: "已付清", variant: "paid" },
};

export const inventoryStatusLabels: Record<string, { label: string; variant: StatusBadgeProps["variant"] }> = {
  inStock: { label: "庫存充足", variant: "inStock" },
  lowStock: { label: "庫存不足", variant: "lowStock" },
  outOfStock: { label: "缺貨", variant: "outOfStock" },
};
