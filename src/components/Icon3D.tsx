import { icon3DSrc, type Icon3DName } from "@/lib/icons3d";
import { cn } from "@/lib/utils";

export type { Icon3DName };

interface Icon3DProps {
  name: Icon3DName;
  className?: string;
  loading?: "lazy" | "eager";
  /** Faded, for the "off" side of a toggle such as favourite (a picture can't change colour). */
  off?: boolean;
}

/** The app's 3D glass icon, always next to a label or inside a button with an aria-label. */
export function Icon3D({ name, className, loading = "lazy", off }: Icon3DProps) {
  return (
    <img
      src={icon3DSrc(name)}
      alt=""
      aria-hidden="true"
      loading={loading}
      draggable={false}
      width={40}
      height={40}
      className={cn("size-10 shrink-0 object-contain transition-[opacity,filter] duration-200", off && "opacity-60 saturate-50", className)}
    />
  );
}
