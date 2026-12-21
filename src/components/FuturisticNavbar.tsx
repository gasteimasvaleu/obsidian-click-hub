import { Link, useNavigate } from "react-router-dom";
import { Info, UserCircle, LogOut, LogIn, Settings } from "lucide-react";
import { ExpandMenu } from "@/components/ui/expand-menu";
import { BrandLogo } from "@/components/BrandLogo";
import { useAuth } from "@/contexts/AuthContext";

/**
 * Top bar: logo on the left, round menu button on the right that expands to the left.
 * Height = safe area + 3.25rem from the screen top; body already pads the safe area,
 * so PageContainer's 4rem lands 12px below the bar.
 */
export const FuturisticNavbar = (_props: { light?: boolean }) => {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="water-glass water-lens fixed inset-x-0 top-0 z-50 rounded-none border-x-0 border-t-0 pt-[calc(env(safe-area-inset-top)+0.25rem)]">
      <div className="mx-auto flex h-12 max-w-4xl items-center justify-between px-[13px]">
        <Link to="/" aria-label="BíbliaToon Club — Início">
          <BrandLogo className="h-8" />
        </Link>
        <ExpandMenu
          items={[
            ...(user
              ? [
                  { icon: <UserCircle size={18} />, label: "Meu Perfil", onClick: () => navigate("/profile") },
                  ...(isAdmin ? [{ icon: <Settings size={18} />, label: "Painel Admin", onClick: () => navigate("/admin") }] : []),
                ]
              : []),
            { icon: <Info size={18} />, label: "Sobre", onClick: () => navigate("/sobre") },
            user
              ? { icon: <LogOut size={18} />, label: "Sair", onClick: () => signOut(), className: "text-destructive hover:text-destructive" }
              : { icon: <LogIn size={18} />, label: "Entrar", onClick: () => navigate("/login") },
          ]}
        />
      </div>
    </nav>
  );
};
