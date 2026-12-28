import logo from "@/assets/splash/logo.webp";
import { cn } from "@/lib/utils";

/** The BíbliaToon logo, used in the top bar and at the top of sheets. */
export function BrandLogo({ className }: { className?: string }) {
  return <img src={logo} alt="BíbliaToon Club" className={cn("logo-pop h-9 w-auto", className)} />;
}
