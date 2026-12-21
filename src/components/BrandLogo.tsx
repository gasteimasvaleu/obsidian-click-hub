import { cn } from "@/lib/utils";

const LOGO_URL = "https://fnksvazibtekphseknob.supabase.co/storage/v1/object/public/criativos/logonova2navbar.png";

/** The BíbliaToon logo, used in the top bar and at the top of sheets. */
export function BrandLogo({ className }: { className?: string }) {
  return <img src={LOGO_URL} alt="BíbliaToon Club" className={cn("logo-pop h-9 w-auto", className)} />;
}
