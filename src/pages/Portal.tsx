import { useState } from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  FileText,
  ShoppingCart,
  Clock,
  CreditCard,
  Wrench,
  Eye,
  Download,
  MessageSquare,
  User,
  Phone,
  Mail,
} from "lucide-react";
import { StatusBadge, orderStatusLabels, paymentStatusLabels } from "@/components/ui/status-badge";
import { mockOrders, mockQuotes, mockPayments } from "@/data/mockData";
import { DrawerModal } from "@/components/shared/DrawerModal";
import { FileUploader } from "@/components/shared/FileUploader";

const PortalPage = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [repairModalOpen, setRepairModalOpen] = useState(false);

  if (!isLoggedIn) {
    return (
      <PublicLayout>
        <div className="container py-8 md:py-12">
          <div className="max-w-md mx-auto">
            <div className="text-center mb-8">
              <h1 className="section-title mb-3">客戶入口</h1>
              <p className="section-subtitle">登入查看您的報價、訂單與進度</p>
            </div>
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">手機號碼</Label>
                  <Input id="phone" placeholder="0912-345-678" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="code">驗證碼</Label>
                  <div className="flex gap-2">
                    <Input id="code" placeholder="請輸入驗證碼" />
                    <Button variant="outline">發送驗證碼</Button>
                  </div>
                </div>
                <Button
                  className="w-full btn-gradient-primary"
                  onClick={() => setIsLoggedIn(true)}
                >
                  登入
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  首次登入會自動建立帳號
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="container py-8 md:py-12">
        <div className="max-w-4xl mx-auto">
          {/* 用戶資訊 */}
          <Card className="mb-6">
            <CardContent className="py-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">王小明 您好</p>
                    <p className="text-sm text-muted-foreground">0912-345-678</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setRepairModalOpen(true)}>
                    <Wrench className="h-4 w-4 mr-1" />
                    保固報修
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setIsLoggedIn(false)}>
                    登出
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 標籤頁 */}
          <Tabs defaultValue="orders" className="space-y-6">
            <TabsList className="grid grid-cols-4 w-full">
              <TabsTrigger value="quotes" className="text-xs md:text-sm">
                <FileText className="h-4 w-4 mr-1 hidden sm:inline" />
                報價單
              </TabsTrigger>
              <TabsTrigger value="orders" className="text-xs md:text-sm">
                <ShoppingCart className="h-4 w-4 mr-1 hidden sm:inline" />
                訂單
              </TabsTrigger>
              <TabsTrigger value="progress" className="text-xs md:text-sm">
                <Clock className="h-4 w-4 mr-1 hidden sm:inline" />
                進度
              </TabsTrigger>
              <TabsTrigger value="payments" className="text-xs md:text-sm">
                <CreditCard className="h-4 w-4 mr-1 hidden sm:inline" />
                付款
              </TabsTrigger>
            </TabsList>

            {/* 報價單 */}
            <TabsContent value="quotes" className="space-y-4">
              {mockQuotes.map((quote) => (
                <Card key={quote.id}>
                  <CardContent className="py-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold">{quote.id}</p>
                          <StatusBadge variant={quote.status}>
                            {quote.status === 'approved' ? '已核准' : quote.status === 'pending' ? '待確認' : quote.status}
                          </StatusBadge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          建立於 {quote.createdAt} | 有效至 {quote.validUntil}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="text-xl font-bold text-primary">
                          ${quote.total.toLocaleString()}
                        </p>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-1" />
                          查看
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            {/* 訂單 */}
            <TabsContent value="orders" className="space-y-4">
              {mockOrders.map((order) => {
                const statusInfo = orderStatusLabels[order.status];
                return (
                  <Card key={order.id}>
                    <CardContent className="py-4">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold">{order.id}</p>
                            <StatusBadge variant={statusInfo?.variant}>
                              {statusInfo?.label}
                            </StatusBadge>
                          </div>
                          <p className="text-sm text-muted-foreground">{order.address}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-xl font-bold">${order.total.toLocaleString()}</p>
                            <p className="text-xs text-muted-foreground">
                              已付 ${order.paidAmount.toLocaleString()}
                            </p>
                          </div>
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4 mr-1" />
                            詳情
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </TabsContent>

            {/* 進度 */}
            <TabsContent value="progress">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">工程進度 - {mockOrders[0].id}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {mockOrders[0].stages.map((stage, index) => (
                      <div key={stage.id} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div
                            className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium ${
                              stage.status === 'completed'
                                ? 'bg-success text-success-foreground'
                                : stage.status === 'inProgress'
                                ? 'bg-accent text-accent-foreground'
                                : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            {index + 1}
                          </div>
                          {index < mockOrders[0].stages.length - 1 && (
                            <div className="w-0.5 flex-1 bg-border mt-2" />
                          )}
                        </div>
                        <div className="flex-1 pb-6">
                          <p className="font-medium">{stage.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {stage.status === 'completed'
                              ? '已完成'
                              : stage.status === 'inProgress'
                              ? '進行中'
                              : '待進行'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* 付款 */}
            <TabsContent value="payments" className="space-y-4">
              {mockPayments.map((payment) => (
                <Card key={payment.id}>
                  <CardContent className="py-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold">訂單 {payment.orderId}</p>
                          <StatusBadge
                            variant={payment.status === 'confirmed' ? 'paid' : 'unpaid'}
                          >
                            {payment.status === 'confirmed' ? '已收款' : '待付款'}
                          </StatusBadge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {payment.status === 'confirmed'
                            ? `付款日期: ${payment.paidDate}`
                            : `付款期限: ${payment.dueDate}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="text-xl font-bold">${payment.amount.toLocaleString()}</p>
                        {payment.status === 'pending' && (
                          <Button size="sm" className="btn-gradient-accent">
                            立即付款
                          </Button>
                        )}
                        {payment.status === 'confirmed' && (
                          <Button variant="outline" size="sm">
                            <Download className="h-4 w-4 mr-1" />
                            收據
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* 報修 Modal */}
      <DrawerModal
        open={repairModalOpen}
        onOpenChange={setRepairModalOpen}
        title="保固報修"
        description="請描述您遇到的問題，我們會盡快處理"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>訂單編號</Label>
            <Input placeholder="請輸入訂單編號" />
          </div>
          <div className="space-y-2">
            <Label>問題描述</Label>
            <Textarea placeholder="請詳細描述問題..." rows={4} />
          </div>
          <div className="space-y-2">
            <Label>上傳照片</Label>
            <FileUploader accept="image/*" maxFiles={5} />
          </div>
          <Button className="w-full btn-gradient-primary">
            <MessageSquare className="h-4 w-4 mr-2" />
            送出報修
          </Button>
        </div>
      </DrawerModal>
    </PublicLayout>
  );
};

export default PortalPage;
