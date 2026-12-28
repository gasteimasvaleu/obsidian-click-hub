import { cn } from "@/lib/utils";

const DOTS = [
  { name: "green", size: "size-3.5 z-0", look: "bg-green-400 shadow-[0_0_12px_rgba(74,222,128,0.75),0_0_24px_rgba(74,222,128,0.3)]" },
  { name: "blue", size: "size-6 z-10", look: "bg-blue-400 shadow-[0_0_16px_rgba(96,165,250,0.7),0_0_30px_rgba(96,165,250,0.25)]" },
  { name: "red", size: "size-4 z-30", look: "bg-red-400 shadow-[0_0_12px_rgba(248,113,113,0.75),0_0_24px_rgba(248,113,113,0.3)]" },
  { name: "yellow", size: "size-5 z-40", look: "bg-yellow-400 shadow-[0_0_14px_rgba(250,204,21,0.75),0_0_26px_rgba(250,204,21,0.3)]" },
];

/** Four coloured dots orbiting each other at different speeds (keyframes `orbit-*` in index.css). */
export const OrbitLoader = ({ className }: { className?: string }) => (
  <div role="status" aria-label="Carregando" className={cn("relative isolate flex h-24 w-44 items-center justify-center", className)}>
    {DOTS.map(({ name, size, look }) => (
      <span key={name} className={cn("absolute rounded-full", size, look)} style={{ animationName: `orbit-${name}` }} data-orbit={name} />
    ))}
  </div>
);
