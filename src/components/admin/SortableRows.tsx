import { createContext, useContext, type ReactNode } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

const DisabledContext = createContext(false);

const somenteVertical: Modifier = ({ transform }) => ({ ...transform, x: 0 });

interface SortableListProps {
  ids: string[];
  /** Posições (a partir de 0) do item arrastado e de onde ele foi solto. */
  onReorder: (de: number, para: number) => void;
  disabled?: boolean;
  children: ReactNode;
}

/** Envolve a tabela inteira; as linhas arrastáveis são `SortableTableRow`. */
export function SortableList({ ids, onReorder, disabled = false, children }: SortableListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const de = ids.indexOf(String(active.id));
    const para = ids.indexOf(String(over.id));
    if (de >= 0 && para >= 0) onReorder(de, para);
  };

  return (
    <DisabledContext.Provider value={disabled}>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[somenteVertical]}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={ids} strategy={verticalListSortingStrategy} disabled={disabled}>
          {children}
        </SortableContext>
      </DndContext>
    </DisabledContext.Provider>
  );
}

/** Linha de tabela com a alça de arrastar na primeira coluna. */
export function SortableTableRow({ id, children }: { id: string; children: ReactNode }) {
  const disabled = useContext(DisabledContext);
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id, disabled });

  return (
    <TableRow
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(isDragging && "relative z-10 bg-muted shadow-lg")}
    >
      <TableCell className="w-12">
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          disabled={disabled}
          aria-label="Arrastar para mudar a ordem"
          title={disabled ? "Escolha um grupo no filtro para organizar" : "Arrastar para mudar a ordem"}
          className={cn(
            "flex h-8 w-8 touch-none items-center justify-center rounded-md text-muted-foreground",
            disabled ? "cursor-not-allowed opacity-30" : "cursor-grab hover:bg-muted active:cursor-grabbing",
          )}
        >
          <GripVertical className="h-4 w-4" />
        </button>
      </TableCell>
      {children}
    </TableRow>
  );
}
