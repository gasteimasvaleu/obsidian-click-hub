import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface GlowPaletteItem {
  id: string;
  label: string;
  hsl: string; // HSL triplet without hsl() wrapper, matching the --feature-* tokens
  /** Lightness of the colored-card middle tone, low enough for white text (>= 3:1). */
  deep: number;
}

// Verde Neon (padrão do app) + as 9 cores dos cards da tela inicial
export const GLOW_PALETTE: GlowPaletteItem[] = [
  { id: 'neon', label: 'Verde Neon', hsl: '146 100% 50%', deep: 30 },
  { id: 'bible', label: 'Azul', hsl: '217 91% 60%', deep: 50 },
  { id: 'devotional', label: 'Roxo', hsl: '270 91% 65%', deep: 50 },
  { id: 'prayer', label: 'Amarelo', hsl: '48 100% 50%', deep: 34 },
  { id: 'music', label: 'Vermelho', hsl: '0 84% 55%', deep: 46 },
  { id: 'coloring', label: 'Verde-limão', hsl: '80 92% 42%', deep: 30 },
  { id: 'friend', label: 'Verde', hsl: '158 84% 38%', deep: 30 },
  { id: 'parents', label: 'Rosa', hsl: '330 85% 62%', deep: 45 },
  { id: 'games', label: 'Lima', hsl: '95 75% 40%', deep: 30 },
  { id: 'community', label: 'Índigo', hsl: '245 85% 60%', deep: 55 },
];

export type GlowColor = string;

interface ThemePreferencesContextType {
  glowColor: GlowColor;
  setGlowColor: (color: GlowColor) => void;
}

const STORAGE_KEY = 'neon-glow-color';

const getStoredGlowColor = (): GlowColor => {
  if (typeof window === 'undefined') return 'devotional';
  const stored = localStorage.getItem(STORAGE_KEY);
  // Migração das preferências antigas (apenas verde/roxo)
  if (stored === 'green') return 'neon';
  if (stored === 'purple') return 'devotional';
  if (stored && GLOW_PALETTE.some((c) => c.id === stored)) return stored;
  return 'devotional';
};

const defaultContext: ThemePreferencesContextType = {
  glowColor: getStoredGlowColor(),
  setGlowColor: () => {},
};

const ThemePreferencesContext = createContext<ThemePreferencesContextType>(defaultContext);

const applyGlowCssVars = (color: GlowColor) => {
  const item = GLOW_PALETTE.find((c) => c.id === color) ?? GLOW_PALETTE.find((c) => c.id === 'devotional');
  if (!item) return;
  const [hue, saturation] = item.hsl.split(' ');
  // Keep bright palette colors for bubbles; use a darker matching accent for legible controls and text.
  const accent = `${hue} ${saturation} 36%`;
  document.documentElement.style.setProperty('--user-accent', accent);
  document.documentElement.style.setProperty('--user-accent-foreground', '0 0% 100%');
  document.documentElement.style.setProperty('--user-accent-soft', `${hue} ${saturation} 95%`);
  document.documentElement.style.setProperty('--user-accent-strong', `${hue} ${saturation} 30%`);
  document.documentElement.style.setProperty('--user-title-end', `${hue} ${saturation} 90%`);
  document.documentElement.style.setProperty('--user-glow-color', `hsl(${item.hsl})`);
  document.documentElement.style.setProperty('--user-glow-deep', `${hue} ${saturation} ${item.deep}%`);
  document.documentElement.style.setProperty('--user-glow', `hsl(${item.hsl} / 0.4)`);
  document.documentElement.style.setProperty('--user-glow-hover', `hsl(${item.hsl} / 0.3)`);
};


export const ThemePreferencesProvider = ({ children }: { children: ReactNode }) => {
  const [glowColor, setGlowColorState] = useState<GlowColor>(getStoredGlowColor);

  const setGlowColor = (color: GlowColor) => {
    setGlowColorState(color);
    localStorage.setItem(STORAGE_KEY, color);
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, glowColor);
    applyGlowCssVars(glowColor);
  }, [glowColor]);

  return (
    <ThemePreferencesContext.Provider value={{ glowColor, setGlowColor }}>
      {children}
    </ThemePreferencesContext.Provider>
  );
};

export const useThemePreferences = () => {
  return useContext(ThemePreferencesContext);
};
