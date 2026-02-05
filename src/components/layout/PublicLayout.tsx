import { Header } from "./Header";
import { FloatingContact } from "@/components/shared/FloatingContact";

interface PublicLayoutProps {
  children: React.ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>{children}</main>
      <FloatingContact />
    </div>
  );
}
