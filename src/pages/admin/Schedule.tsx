import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, LayoutGrid, Clock, MapPin, User, GripVertical } from "lucide-react";
import { StatusBadge, workOrderStatusLabels } from "@/components/ui/status-badge";
import { mockWorkOrders, mockBookings, WorkOrder, Booking } from "@/data/mockData";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";
import { toast } from "@/hooks/use-toast";

// Kanban columns
const kanbanColumns = [
  { id: "scheduled", label: "已排程", color: "bg-info/10 border-info/20" },
  { id: "dispatched", label: "已派工", color: "bg-warning/10 border-warning/20" },
  { id: "onSite", label: "施工中", color: "bg-accent/10 border-accent/20" },
  { id: "done", label: "已完工", color: "bg-success/10 border-success/20" },
];

const SchedulePage = () => {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [workOrders, setWorkOrders] = useState(mockWorkOrders);
  const [draggedItem, setDraggedItem] = useState<WorkOrder | null>(null);

  const handleDragStart = (e: React.DragEvent, workOrder: WorkOrder) => {
    setDraggedItem(workOrder);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, newStatus: WorkOrder["status"]) => {
    e.preventDefault();
    if (draggedItem) {
      setWorkOrders(
        workOrders.map((wo) =>
          wo.id === draggedItem.id ? { ...wo, status: newStatus } : wo
        )
      );
      setDraggedItem(null);
      toast({ title: "已更新工單狀態" });
    }
  };

  const getOrdersByStatus = (status: string) =>
    workOrders.filter((wo) => wo.status === status);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* 頁面標題 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">排程派工</h1>
            <p className="text-muted-foreground">管理工單排程與師傅派遣</p>
          </div>
          <Button
            className="btn-gradient-primary"
            onClick={() => toast({ title: "新增工單", description: "請由「訂單/工程管理」建立工單後至此排程。" })}
          >
            新增工單
          </Button>
        </div>

        {/* 視圖切換 */}
        <Tabs defaultValue="kanban" className="space-y-6">
          <TabsList>
            <TabsTrigger value="calendar">
              <CalendarDays className="h-4 w-4 mr-2" />
              日曆視圖
            </TabsTrigger>
            <TabsTrigger value="kanban">
              <LayoutGrid className="h-4 w-4 mr-2" />
              看板視圖
            </TabsTrigger>
          </TabsList>

          {/* 日曆視圖 */}
          <TabsContent value="calendar">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* 日曆 */}
              <Card>
                <CardContent className="p-4">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    locale={zhTW}
                    className="rounded-md border-0 pointer-events-auto"
                  />
                </CardContent>
              </Card>

              {/* 當日排程 */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>
                    {date && format(date, "yyyy年MM月dd日 (EEEE)", { locale: zhTW })}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* 預約 */}
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-3">客戶預約</h4>
                    {mockBookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg mb-2"
                      >
                        <div className="h-10 w-10 rounded-lg bg-info/10 flex items-center justify-center">
                          <Clock className="h-5 w-5 text-info" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{booking.customerName}</p>
                            <Badge variant="outline">{booking.timeSlot}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {booking.address}
                          </p>
                        </div>
                        <StatusBadge
                          variant={booking.status === "confirmed" ? "confirmed" : "pending"}
                        >
                          {booking.status === "confirmed" ? "已確認" : "待確認"}
                        </StatusBadge>
                      </div>
                    ))}
                  </div>

                  {/* 工單 */}
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-3">施工工單</h4>
                    {workOrders.map((wo) => (
                      <div
                        key={wo.id}
                        className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg mb-2"
                      >
                        <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                          <User className="h-5 w-5 text-accent" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{wo.customerName}</p>
                            <Badge variant="outline">{wo.scheduledTime}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {wo.assignee} | {wo.description}
                          </p>
                        </div>
                        <StatusBadge variant={wo.status}>
                          {workOrderStatusLabels[wo.status]?.label}
                        </StatusBadge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 看板視圖 */}
          <TabsContent value="kanban">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {kanbanColumns.map((column) => (
                <div
                  key={column.id}
                  className={`rounded-lg border p-4 min-h-[400px] ${column.color}`}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, column.id as WorkOrder["status"])}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold">{column.label}</h3>
                    <Badge variant="secondary">
                      {getOrdersByStatus(column.id).length}
                    </Badge>
                  </div>
                  <div className="space-y-3">
                    {getOrdersByStatus(column.id).map((wo) => (
                      <div
                        key={wo.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, wo)}
                        className="bg-card border border-border rounded-lg p-3 cursor-grab active:cursor-grabbing shadow-sm hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <GripVertical className="h-4 w-4 text-muted-foreground" />
                            <p className="font-medium text-sm">{wo.customerName}</p>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {wo.scheduledTime}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                          {wo.description}
                        </p>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <User className="h-3 w-3" />
                          {wo.assignee}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground text-center mt-4">
              💡 拖放工單卡片可快速更新狀態
            </p>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default SchedulePage;
