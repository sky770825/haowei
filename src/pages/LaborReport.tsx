/**
 * 勞報單填寫說明：表單僅能透過廠商專屬連結填寫，不提供主站入口。
 */
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PenLine, Link2 } from "lucide-react";

export default function LaborReportPage() {
  return (
    <PublicLayout>
      <div className="container py-12 md:py-16">
        <div className="max-w-xl mx-auto text-center space-y-6">
          <div className="flex justify-center">
            <div className="rounded-full bg-muted p-4">
              <PenLine className="h-10 w-10 text-muted-foreground" />
            </div>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">勞報單填寫</h1>
          <p className="text-muted-foreground">
            勞報單需透過廠商提供的專屬連結填寫，請向您的配合廠商索取填寫連結。
          </p>
          <Card className="text-left">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Link2 className="h-4 w-4" />
                如何取得連結？
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>每位廠商都有專屬的勞報單網址，由後台產生並提供給廠商。請向派案或配合的廠商索取該連結後，於連結頁面填寫並送出即可。</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
}
