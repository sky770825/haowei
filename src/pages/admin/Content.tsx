import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  GripVertical,
  Trash2,
  Eye,
  Save,
  Image,
  Type,
  LayoutGrid,
  Quote,
  List,
  Send,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface ContentBlock {
  id: string;
  type: "hero" | "text" | "image" | "features" | "testimonial" | "faq" | "cta";
  data: Record<string, unknown>;
}

const blockTypes = [
  { type: "hero", label: "主視覺", icon: LayoutGrid },
  { type: "text", label: "文字區塊", icon: Type },
  { type: "image", label: "圖片", icon: Image },
  { type: "features", label: "特色列表", icon: List },
  { type: "testimonial", label: "見證/評價", icon: Quote },
  { type: "cta", label: "行動呼籲", icon: Send },
];

const ContentEditor = () => {
  const [blocks, setBlocks] = useState<ContentBlock[]>([
    {
      id: "1",
      type: "hero",
      data: {
        title: "讓家更安全",
        subtitle: "專業居家照護改裝",
        description: "為您的摯愛打造無障礙、適老化的居家環境",
        buttonText: "立即估價",
      },
    },
    {
      id: "2",
      type: "text",
      data: {
        title: "我們的服務",
        content: "從浴室改裝到全屋動線優化，我們用專業與用心，守護每一個家庭。",
      },
    },
    {
      id: "3",
      type: "features",
      data: {
        items: [
          { title: "安全保障", description: "符合建築安全規範" },
          { title: "快速施工", description: "專業團隊，最快3天" },
          { title: "政府補助", description: "協助申請長照補助" },
        ],
      },
    },
  ]);
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [isPreview, setIsPreview] = useState(false);

  const addBlock = (type: ContentBlock["type"]) => {
    const newBlock: ContentBlock = {
      id: Date.now().toString(),
      type,
      data: getDefaultData(type),
    };
    setBlocks([...blocks, newBlock]);
    setSelectedBlock(newBlock.id);
  };

  const getDefaultData = (type: ContentBlock["type"]) => {
    switch (type) {
      case "hero":
        return { title: "標題", subtitle: "副標題", description: "描述文字", buttonText: "按鈕" };
      case "text":
        return { title: "標題", content: "內容文字" };
      case "image":
        return { src: "", alt: "圖片描述", caption: "" };
      case "features":
        return { items: [{ title: "特色", description: "描述" }] };
      case "testimonial":
        return { quote: "客戶評價", author: "客戶名稱", role: "身份" };
      case "cta":
        return { title: "行動呼籲標題", buttonText: "按鈕文字", buttonLink: "/quote" };
      default:
        return {};
    }
  };

  const updateBlock = (id: string, data: Record<string, unknown>) => {
    setBlocks(blocks.map((b) => (b.id === id ? { ...b, data } : b)));
  };

  const deleteBlock = (id: string) => {
    setBlocks(blocks.filter((b) => b.id !== id));
    if (selectedBlock === id) setSelectedBlock(null);
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newBlocks = [...blocks];
    const draggedItem = newBlocks[draggedIndex];
    newBlocks.splice(draggedIndex, 1);
    newBlocks.splice(index, 0, draggedItem);
    setBlocks(newBlocks);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const selectedBlockData = blocks.find((b) => b.id === selectedBlock);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* 頁面標題 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">前端內容編輯</h1>
            <p className="text-muted-foreground">使用區塊編輯器管理網站內容</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsPreview(!isPreview)}>
              <Eye className="h-4 w-4 mr-2" />
              {isPreview ? "編輯模式" : "預覽"}
            </Button>
            <Button
              className="btn-gradient-primary"
              onClick={() => {
                toast({ title: "內容已發布", description: "目前為前端預覽，正式環境需串接 API 寫入後端。" });
              }}
            >
              <Send className="h-4 w-4 mr-2" />
              發布
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 區塊列表 */}
          <div className="lg:col-span-2 space-y-4">
            {/* 新增區塊 */}
            <Card>
              <CardContent className="p-4">
                <p className="text-sm font-medium mb-3">新增區塊</p>
                <div className="flex flex-wrap gap-2">
                  {blockTypes.map((bt) => (
                    <Button
                      key={bt.type}
                      variant="outline"
                      size="sm"
                      onClick={() => addBlock(bt.type as ContentBlock["type"])}
                    >
                      <bt.icon className="h-4 w-4 mr-1" />
                      {bt.label}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 區塊列表 */}
            <div className="space-y-3">
              {blocks.map((block, index) => (
                <Card
                  key={block.id}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`cursor-pointer transition-all ${
                    selectedBlock === block.id
                      ? "ring-2 ring-primary"
                      : "hover:border-primary/50"
                  } ${draggedIndex === index ? "opacity-50" : ""}`}
                  onClick={() => setSelectedBlock(block.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <GripVertical className="h-5 w-5 text-muted-foreground cursor-grab" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          {blockTypes.find((bt) => bt.type === block.type)?.icon && (
                            <div className="h-8 w-8 rounded bg-muted flex items-center justify-center">
                              {(() => {
                                const Icon = blockTypes.find((bt) => bt.type === block.type)?.icon;
                                return Icon ? <Icon className="h-4 w-4" /> : null;
                              })()}
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-sm">
                              {blockTypes.find((bt) => bt.type === block.type)?.label}
                            </p>
                            <p className="text-xs text-muted-foreground truncate max-w-[180px] sm:max-w-[200px] md:max-w-[240px]">
                              {block.data.title || block.data.quote || "未設定標題"}
                            </p>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteBlock(block.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {blocks.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Plus className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>還沒有任何區塊</p>
                  <p className="text-sm">點擊上方按鈕新增區塊</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* 編輯面板 */}
          <div>
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="text-lg">
                  {selectedBlockData
                    ? blockTypes.find((bt) => bt.type === selectedBlockData.type)?.label
                    : "選擇區塊"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedBlockData ? (
                  <div className="space-y-4">
                    {selectedBlockData.type === "hero" && (
                      <>
                        <div className="space-y-2">
                          <Label>標題</Label>
                          <Input
                            value={selectedBlockData.data.title}
                            onChange={(e) =>
                              updateBlock(selectedBlockData.id, {
                                ...selectedBlockData.data,
                                title: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>副標題</Label>
                          <Input
                            value={selectedBlockData.data.subtitle}
                            onChange={(e) =>
                              updateBlock(selectedBlockData.id, {
                                ...selectedBlockData.data,
                                subtitle: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>描述</Label>
                          <Textarea
                            value={selectedBlockData.data.description}
                            onChange={(e) =>
                              updateBlock(selectedBlockData.id, {
                                ...selectedBlockData.data,
                                description: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>按鈕文字</Label>
                          <Input
                            value={selectedBlockData.data.buttonText}
                            onChange={(e) =>
                              updateBlock(selectedBlockData.id, {
                                ...selectedBlockData.data,
                                buttonText: e.target.value,
                              })
                            }
                          />
                        </div>
                      </>
                    )}

                    {selectedBlockData.type === "text" && (
                      <>
                        <div className="space-y-2">
                          <Label>標題</Label>
                          <Input
                            value={selectedBlockData.data.title}
                            onChange={(e) =>
                              updateBlock(selectedBlockData.id, {
                                ...selectedBlockData.data,
                                title: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>內容</Label>
                          <Textarea
                            rows={4}
                            value={selectedBlockData.data.content}
                            onChange={(e) =>
                              updateBlock(selectedBlockData.id, {
                                ...selectedBlockData.data,
                                content: e.target.value,
                              })
                            }
                          />
                        </div>
                      </>
                    )}

                    {selectedBlockData.type === "cta" && (
                      <>
                        <div className="space-y-2">
                          <Label>標題</Label>
                          <Input
                            value={selectedBlockData.data.title}
                            onChange={(e) =>
                              updateBlock(selectedBlockData.id, {
                                ...selectedBlockData.data,
                                title: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>按鈕文字</Label>
                          <Input
                            value={selectedBlockData.data.buttonText}
                            onChange={(e) =>
                              updateBlock(selectedBlockData.id, {
                                ...selectedBlockData.data,
                                buttonText: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>按鈕連結</Label>
                          <Select
                            value={selectedBlockData.data.buttonLink}
                            onValueChange={(v) =>
                              updateBlock(selectedBlockData.id, {
                                ...selectedBlockData.data,
                                buttonLink: v,
                              })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="/quote">線上報價</SelectItem>
                              <SelectItem value="/booking">預約到府</SelectItem>
                              <SelectItem value="/portal">客戶入口</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </>
                    )}

                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={() => {
                        toast({ title: "區塊已儲存", description: "變更已套用至目前頁面，發布時一併送出。" });
                      }}
                    >
                      <Save className="h-4 w-4 mr-2" />
                      儲存區塊
                    </Button>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    點擊左側區塊進行編輯
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ContentEditor;
