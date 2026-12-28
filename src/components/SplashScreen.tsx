import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { OrbitLoader } from "@/components/OrbitLoader";
import fundoCelular from "@/assets/login/fundo-celular.webp";
import fundoTablet from "@/assets/login/fundo-tablet.webp";
import logo from "@/assets/splash/logo.webp";

const SPLASH_DURATION_MS = 3000;
const FADE_MS = 500;
/** The app mounts this long before the fade, so its own "Carregando..." is over when it shows. */
const MOUNT_AHEAD_MS = 700;

interface SplashScreenProps {
  /** Time to mount the app, still hidden under the splash. */
  onComplete: () => void;
  /** The fade ended and the splash can be removed. */
  onGone: () => void;
}

/**
 * Opening screen. Same background and logo position as Login, as the first paint in index.html and as the
 * iPhone launch screen (LaunchScreen.storyboard), so each turns into the next without a jump.
 */
export const SplashScreen = ({ onComplete, onGone }: SplashScreenProps) => {
  const [leaving, setLeaving] = useState(false);
  const callbacks = useRef({ onComplete, onGone });
  callbacks.current = { onComplete, onGone };

  useEffect(() => {
    const mount = setTimeout(() => callbacks.current.onComplete(), SPLASH_DURATION_MS - MOUNT_AHEAD_MS);
    const exit = setTimeout(() => setLeaving(true), SPLASH_DURATION_MS);
    const gone = setTimeout(() => callbacks.current.onGone(), SPLASH_DURATION_MS + FADE_MS);
    return () => {
      clearTimeout(mount);
      clearTimeout(exit);
      clearTimeout(gone);
    };
  }, []);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[10000] flex flex-col items-center overflow-hidden bg-[#edf1f8] px-5 pt-[max(35vh,76vw)] transition-opacity ease-out md:pt-[40vh]",
        leaving && "pointer-events-none opacity-0",
      )}
      style={{ transitionDuration: `${FADE_MS}ms` }}
    >
      <picture aria-hidden className="pointer-events-none absolute inset-0">
        <source media="(min-width: 768px)" srcSet={fundoTablet} />
        <img src={fundoCelular} alt="" decoding="sync" className="h-full w-full object-cover object-top" />
      </picture>
      <img src={logo} alt="BíbliaToon Club" decoding="sync" className="logo-pop relative h-11 w-auto md:h-14" />
      <OrbitLoader className="mt-8 md:mt-12 md:scale-150" />
    </div>
  );
};
