import { Link, useNavigate } from "react-router-dom";
import { Icon3D } from "@/components/Icon3D";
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
                  { icon: <Icon3D name="perfil" className="size-6" />, label: "Meu Perfil", onClick: () => navigate("/profile") },
                  ...(isAdmin ? [{ icon: <Icon3D name="topo-painel" className="size-6" />, label: "Painel Admin", onClick: () => navigate("/admin") }] : []),
                ]
              : []),
            { icon: <Icon3D name="sobre" className="size-6" />, label: "Sobre", onClick: () => navigate("/sobre") },
            user
              ? { icon: <Icon3D name="topo-sair" className="size-6" />, label: "Sair", onClick: () => signOut(), className: "text-destructive hover:text-destructive" }
              : { icon: <Icon3D name="topo-entrar" className="size-6" />, label: "Entrar", onClick: () => navigate("/login") },
          ]}
        />
      </div>
    </nav>
  );
};
