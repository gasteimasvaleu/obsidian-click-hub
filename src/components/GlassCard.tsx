import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hoverable?: boolean;
  pressable?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export const GlassCard = ({ 
  children, 
  className, 
  hoverable = false,
  pressable = false,
  onClick,
  style 
}: GlassCardProps) => {

  return (
    <div 
      onClick={onClick}
      style={style}
      className={cn(
        "glass-panel relative rounded-3xl p-6",
        hoverable && "cursor-pointer transition-transform duration-300 hover:scale-[1.02]",
        pressable && "active:scale-[0.98]",
        className
      )}
    >
      {children}
    </div>
  );
};
