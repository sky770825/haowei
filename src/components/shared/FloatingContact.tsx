import { useState } from "react";
import { MessageCircle, Phone, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FloatingContact() {
  const [isOpen, setIsOpen] = useState(false);

  const lineUrl = (typeof import.meta !== "undefined" && (import.meta as unknown as { env?: { VITE_LINE_OFFICIAL_URL?: string } }).env?.VITE_LINE_OFFICIAL_URL) || "#";
  const contactOptions = [
    {
      icon: MessageCircle,
      label: "LINE 聯繫",
      href: lineUrl,
      className: "bg-[#00B900] hover:bg-[#00A000] text-white",
    },
    {
      icon: Phone,
      label: "撥打電話",
      href: "tel:0800000000",
      className: "bg-primary hover:bg-primary/90 text-primary-foreground",
    },
    {
      icon: Upload,
      label: "上傳需求",
      href: "/quote",
      className: "bg-accent hover:bg-accent/90 text-accent-foreground",
    },
  ];

  return (
    <div className="floating-contact">
      {/* 展開的選項 */}
      <div
        className={cn(
          "flex flex-col gap-2 mb-3 transition-all duration-300",
          isOpen
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-4 pointer-events-none"
        )}
      >
        {contactOptions.map((option, index) => (
          <a
            key={index}
            href={option.href}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-full shadow-lg",
              "text-sm font-medium transition-transform hover:scale-105",
              "animate-scale-in",
              option.className
            )}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <option.icon className="h-4 w-4" />
            <span>{option.label}</span>
          </a>
        ))}
      </div>

      {/* 主按鈕 */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        size="lg"
        className={cn(
          "h-14 w-14 rounded-full shadow-lg transition-all duration-300",
          "btn-gradient-accent",
          isOpen && "rotate-45"
        )}
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </Button>
    </div>
  );
}
