import { useState } from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Calculator, Send } from "lucide-react";
import { serviceTypes } from "@/data/mockData";
import { toast } from "@/hooks/use-toast";

interface QuoteItem {
  id: string;
  serviceId: string;
  serviceName: string;
  unit: string;
  quantity: number;
  unitPrice: number;
}

const QuotePage = () => {
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    notes: "",
  });

  const addItem = () => {
    const newItem: QuoteItem = {
      id: Date.now().toString(),
      serviceId: "",
      serviceName: "",
      unit: "",
      quantity: 1,
      unitPrice: 0,
    };
    setItems([...items, newItem]);
  };

  const updateItem = (id: string, field: keyof QuoteItem, value: string | number) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          if (field === "serviceId") {
            const service = serviceTypes.find((s) => s.id === value);
            if (service) {
              return {
                ...item,
                serviceId: value,
                serviceName: service.name,
                unit: service.unit,
                unitPrice: service.basePrice,
              };
            }
          }
          return { ...item, [field]: value };
        }
        return item;
      })
    );
  };

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  };

  const handleSubmit = () => {
    // TODO: API call - POST /api/quotes
    toast({
      title: "報價需求已送出",
      description: "我們會盡快與您聯繫確認細節",
    });
  };

  return (
    <PublicLayout>
      <div className="container py-8 md:py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="section-title mb-3">線上報價估算</h1>
            <p className="section-subtitle">
              選擇您需要的服務項目，即時試算初估費用
            </p>
          </div>

          <div className="grid gap-6">
            {/* 服務項目 */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center justify-between">
                  <span>服務項目</span>
                  <Button onClick={addItem} size="sm" variant="outline">
                    <Plus className="h-4 w-4 mr-1" />
                    新增項目
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {items.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    點擊「新增項目」開始建立您的報價單
                  </div>
                ) : (
                  items.map((item, index) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 bg-muted/50 rounded-lg"
                    >
                      <div className="md:col-span-4">
                        <Label className="mb-2 block">服務類型</Label>
                        <Select
                          value={item.serviceId}
                          onValueChange={(v) => updateItem(item.id, "serviceId", v)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="選擇服務" />
                          </SelectTrigger>
                          <SelectContent>
                            {serviceTypes.map((service) => (
                              <SelectItem key={service.id} value={service.id}>
                                {service.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="md:col-span-2">
                        <Label className="mb-2 block">數量</Label>
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(item.id, "quantity", parseInt(e.target.value) || 1)
                          }
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Label className="mb-2 block">單位</Label>
                        <Input value={item.unit} disabled />
                      </div>
                      <div className="md:col-span-2">
                        <Label className="mb-2 block">單價</Label>
                        <Input
                          type="number"
                          value={item.unitPrice}
                          onChange={(e) =>
                            updateItem(item.id, "unitPrice", parseInt(e.target.value) || 0)
                          }
                        />
                      </div>
                      <div className="md:col-span-2 flex items-end gap-2">
                        <div className="flex-1">
                          <Label className="mb-2 block">小計</Label>
                          <Input
                            value={`$${(item.quantity * item.unitPrice).toLocaleString()}`}
                            disabled
                          />
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeItem(item.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}

                {items.length > 0 && (
                  <div className="flex justify-end pt-4 border-t border-border">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">初估總價</p>
                      <p className="text-3xl font-bold text-primary">
                        ${calculateTotal().toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        *實際報價以現場丈量為準
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 聯絡資料 */}
            <Card>
              <CardHeader>
                <CardTitle>聯絡資料</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">姓名 *</Label>
                    <Input
                      id="name"
                      value={customerInfo.name}
                      onChange={(e) =>
                        setCustomerInfo({ ...customerInfo, name: e.target.value })
                      }
                      placeholder="請輸入姓名"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">電話 *</Label>
                    <Input
                      id="phone"
                      value={customerInfo.phone}
                      onChange={(e) =>
                        setCustomerInfo({ ...customerInfo, phone: e.target.value })
                      }
                      placeholder="0912-345-678"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={customerInfo.email}
                      onChange={(e) =>
                        setCustomerInfo({ ...customerInfo, email: e.target.value })
                      }
                      placeholder="your@email.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="address">地址</Label>
                    <Input
                      id="address"
                      value={customerInfo.address}
                      onChange={(e) =>
                        setCustomerInfo({ ...customerInfo, address: e.target.value })
                      }
                      placeholder="施工地址"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="notes">補充說明</Label>
                  <Textarea
                    id="notes"
                    value={customerInfo.notes}
                    onChange={(e) =>
                      setCustomerInfo({ ...customerInfo, notes: e.target.value })
                    }
                    placeholder="請描述您的需求或特殊情況..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* 送出按鈕 */}
            <div className="flex flex-col sm:flex-row gap-4 justify-end">
              <Button variant="outline" size="lg">
                <Calculator className="h-5 w-5 mr-2" />
                儲存草稿
              </Button>
              <Button
                size="lg"
                className="btn-gradient-accent"
                onClick={handleSubmit}
                disabled={items.length === 0 || !customerInfo.name || !customerInfo.phone}
              >
                <Send className="h-5 w-5 mr-2" />
                送出報價需求
              </Button>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default QuotePage;
