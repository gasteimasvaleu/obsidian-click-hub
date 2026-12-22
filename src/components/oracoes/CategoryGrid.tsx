import { BookOpen, Star, Shield, Heart, UtensilsCrossed, Sparkles, Church, HeartHandshake, Users, GraduationCap, Moon, Sun, Crown, Droplets, Compass, LucideIcon } from "lucide-react";
import { GlassCard } from "@/components/GlassCard";
import { cardTone } from "@/lib/cardTones";

const imageModules = import.meta.glob<string>("/src/assets/icons-3d/oracao-*.webp", { eager: true, import: "default" });
/** 3D glass icon of a category: src/assets/icons-3d/oracao-<id>.webp ("mariana" uses oracao-maria). */
const categoryImage = (id: string): string | undefined =>
  imageModules[`/src/assets/icons-3d/oracao-${id === "mariana" ? "maria" : id.replace(/_/g, "-")}.webp`];

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export const categories: Category[] = [
  // Orações tradicionais
  { id: "essencial", name: "Essencial", icon: "book-open" },
  { id: "mariana", name: "Maria", icon: "star" },
  { id: "espirito_santo", name: "Espírito Santo", icon: "sparkles" },
  { id: "eucaristica", name: "Eucarística", icon: "church" },
  { id: "misericordia", name: "Misericórdia", icon: "heart-handshake" },
  { id: "penitencia", name: "Penitência", icon: "heart" },
  { id: "santos", name: "Santos", icon: "crown" },
  { id: "sacramentos", name: "Sacramentos", icon: "droplets" },
  { id: "vocacao", name: "Vocação", icon: "compass" },
  // Orações do dia a dia
  { id: "protecao", name: "Proteção", icon: "shield" },
  { id: "refeicao", name: "Refeição", icon: "utensils-crossed" },
  { id: "manha", name: "Manhã", icon: "sun" },
  { id: "noite", name: "Noite", icon: "moon" },
  // Orações infantis
  { id: "familia", name: "Família", icon: "users" },
  { id: "amigos", name: "Amigos", icon: "heart" },
  { id: "escola", name: "Escola", icon: "graduation-cap" },
  { id: "gratidao", name: "Gratidão", icon: "sparkles" },
  { id: "saude", name: "Saúde", icon: "heart" },
];

const iconMap: Record<string, LucideIcon> = {
  "book-open": BookOpen,
  "star": Star,
  "shield": Shield,
  "heart": Heart,
  "utensils-crossed": UtensilsCrossed,
  "sparkles": Sparkles,
  "church": Church,
  "heart-handshake": HeartHandshake,
  "users": Users,
  "graduation-cap": GraduationCap,
  "moon": Moon,
  "sun": Sun,
  "crown": Crown,
  "droplets": Droplets,
  "compass": Compass,
};

const cardClass = (index: number, selected: boolean) =>
  `aura-card aura-compact ${cardTone(index)} flex flex-col items-center justify-center p-2.5 min-h-[100px] text-white ${
    selected ? "ring-[3px] ring-primary ring-offset-2 ring-offset-background" : ""
  }`;

interface CategoryGridProps {
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
  showFavorites: boolean;
  onToggleFavorites: () => void;
  favoritesCount: number;
}

export const CategoryGrid = ({
  selectedCategory,
  onSelectCategory,
  showFavorites,
  onToggleFavorites,
  favoritesCount,
}: CategoryGridProps) => {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-8">
      {/* Favorites button */}
      <GlassCard
        hoverable
        pressable
        onClick={onToggleFavorites}
        className={cardClass(0, showFavorites)}
      >
        <div className="relative">
          {categoryImage("favoritos") ? (
            <img src={categoryImage("favoritos")} alt="" className="mb-1 size-[72px] object-contain drop-shadow-lg" loading="lazy" />
          ) : (
            <Star size={28} className="mb-2" />
          )}
          {favoritesCount > 0 && (
            <span className="absolute -top-1 -right-2 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {favoritesCount}
            </span>
          )}
        </div>
        <span className="text-xs text-center font-semibold">Favoritos</span>
      </GlassCard>

      {/* Category buttons */}
      {categories.map((category, index) => {
        const IconComponent = iconMap[category.icon] || Heart;
        const isSelected = selectedCategory === category.id && !showFavorites;

        return (
          <GlassCard
            key={category.id}
            hoverable
            pressable
            onClick={() => onSelectCategory(category.id)}
            className={cardClass(index + 1, isSelected)}
          >
            {categoryImage(category.id) ? (
              <img src={categoryImage(category.id)} alt="" className="mb-1 size-[72px] object-contain drop-shadow-lg" loading="lazy" />
            ) : (
              <IconComponent size={28} className="mb-2" />
            )}
            <span className="text-xs text-center font-semibold">
              {category.name}
            </span>
          </GlassCard>
        );
      })}
    </div>
  );
};
