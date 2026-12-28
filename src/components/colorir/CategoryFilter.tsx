import { Icon3D, type Icon3DName } from '@/components/Icon3D';

interface CategoryFilterProps {
  selected: string;
  onChange: (category: string) => void;
}

const categories: { value: string; label: string; icon: Icon3DName }[] = [
  { value: 'all', label: 'Todos', icon: 'colorir' },
  { value: 'contos', label: 'Contos', icon: 'filtro-contos' },
  { value: 'parabolas', label: 'Parábolas', icon: 'estudo-parabolas' },
  { value: 'personagens', label: 'Personagens', icon: 'filtro-personagens' },
];

export const CategoryFilter = ({ selected, onChange }: CategoryFilterProps) => {
  return (
    <div className="flex overflow-hidden rounded-full border border-primary/30 bg-card divide-x divide-primary/20">
      {categories.map((cat) => {
        const isActive = selected === cat.value;
        return (
          <button
            key={cat.value}
            type="button"
            onClick={() => onChange(cat.value)}
            aria-pressed={isActive}
            className={`flex h-16 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
              isActive ? 'bg-primary/10 text-primary' : 'text-foreground/60 hover:bg-primary/5 hover:text-primary'
            }`}
          >
            <Icon3D name={cat.icon} className="size-7" />
            {cat.label}
          </button>
        );
      })}
    </div>
  );
};
