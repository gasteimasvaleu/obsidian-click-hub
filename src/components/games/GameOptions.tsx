import { cn } from "@/lib/utils";

interface GameOptionsProps {
  label: string;
  options: readonly { value: number; title: string; label: string }[];
  value: number;
  onChange: (value: number) => void;
}

/** Row of sizes to choose before playing. */
export function GameOptions({ label, options, value, onChange }: GameOptionsProps) {
  return (
    <div role="radiogroup" aria-label={label} className="grid w-full grid-cols-3 gap-2">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-2xl px-1.5 py-2.5 text-center transition-colors",
              active ? "bg-primary text-primary-foreground shadow-lg" : "bg-primary/10 text-primary",
            )}
          >
            <span className="block text-base font-extrabold leading-tight min-[380px]:text-lg">{option.title}</span>
            <span className="block text-xs font-semibold opacity-90">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
