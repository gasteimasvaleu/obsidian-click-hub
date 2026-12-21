import { FuturisticNavbar } from "@/components/FuturisticNavbar";
import { PageContainer } from "@/components/layout/Page";

interface PlataformaLayoutProps {
  children: React.ReactNode;
}

export function PlataformaLayout({ children }: PlataformaLayoutProps) {
  return (
    <div className="min-h-screen">
      <FuturisticNavbar />
      <PageContainer>{children}</PageContainer>
    </div>
  );
}
