import { Link } from "react-router-dom";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  MessageCircle,
  Home,
  FileText,
  Wrench,
  CheckCircle,
  ArrowRight,
  Shield,
  Clock,
  Award,
  Phone,
} from "lucide-react";
import { faqData, caseStudies, processSteps } from "@/data/mockData";

const iconMap: Record<string, React.ReactNode> = {
  MessageCircle: <MessageCircle className="h-6 w-6" />,
  Home: <Home className="h-6 w-6" />,
  FileText: <FileText className="h-6 w-6" />,
  Wrench: <Wrench className="h-6 w-6" />,
  CheckCircle: <CheckCircle className="h-6 w-6" />,
};

const HomePage = () => {
  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/30 to-background" />
        <div className="container relative">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
              讓家更安全
              <br />
              <span className="text-gradient-primary">專業居家照護改裝</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              為您的摯愛打造無障礙、適老化的居家環境。從浴室改裝到全屋動線優化，
              我們用專業與用心，守護每一個家庭。
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/quote">
                <Button size="lg" className="btn-gradient-accent w-full sm:w-auto">
                  立即估價
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/booking">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  預約到府評估
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 md:py-16">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Shield, title: "安全保障", desc: "符合建築安全規範，一年免費保固" },
              { icon: Clock, title: "快速施工", desc: "專業團隊，最快3天完工" },
              { icon: Award, title: "政府補助", desc: "協助申請長照補助，最高省40%" },
            ].map((feature, index) => (
              <Card key={index} className="card-hover border-border/50">
                <CardContent className="p-6 flex items-start gap-4">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="py-12 md:py-16 bg-secondary/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="section-title mb-3">服務流程</h2>
            <p className="section-subtitle">五個步驟，輕鬆打造安全居家</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {processSteps.map((step, index) => (
              <div key={step.step} className="relative">
                <div className="bg-card rounded-xl p-6 text-center border border-border/50 card-hover h-full">
                  <div className="h-12 w-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 text-lg font-bold">
                    {step.step}
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
                {index < processSteps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-3 transform -translate-y-1/2 z-10">
                    <ArrowRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cases */}
      <section className="py-12 md:py-16">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="section-title mb-3">成功案例</h2>
            <p className="section-subtitle">看看我們如何為客戶打造安全居家</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {caseStudies.map((caseItem) => (
              <Card key={caseItem.id} className="overflow-hidden card-hover border-border/50">
                <div className="aspect-video relative overflow-hidden">
                  <img
                    src={caseItem.image}
                    alt={caseItem.title}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                </div>
                <CardContent className="p-5">
                  <h3 className="font-semibold text-foreground mb-2">{caseItem.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{caseItem.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {caseItem.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-secondary text-secondary-foreground text-xs rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-12 md:py-16 bg-secondary/30">
        <div className="container">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="section-title mb-3">常見問題</h2>
              <p className="section-subtitle">有任何疑問？這裡可能有您要的答案</p>
            </div>
            <Accordion type="single" collapsible className="space-y-3">
              {faqData.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`faq-${index}`}
                  className="bg-card border border-border/50 rounded-lg px-4"
                >
                  <AccordionTrigger className="text-left hover:no-underline">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-20 cta-section">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              準備好為家人打造安全居家了嗎？
            </h2>
            <p className="text-primary-foreground/80 mb-8">
              立即預約免費到府評估，讓專業團隊為您規劃最適合的改裝方案
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/booking">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                  預約免費評估
                </Button>
              </Link>
              <a href="tel:0800000000">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                >
                  <Phone className="mr-2 h-5 w-5" />
                  0800-000-000
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <Home className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-bold text-foreground">安居改裝</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 安居改裝. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </PublicLayout>
  );
};

export default HomePage;
