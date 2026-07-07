"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { addCustomCategoryAction, deleteCustomCategoryAction } from "@/actions/category.actions";
import { CHALLENGE_CATEGORIES } from "@/lib/constants";
import { Plus, X, Loader2, Check } from "lucide-react";

interface CategoryPickerProps {
  customCategories: string[];
  onCustomCategoriesChange: (categories: string[]) => void;
  selected: string[];
  onToggle: (type: string) => void;
}

export function CategoryPicker({
  customCategories,
  onCustomCategoriesChange,
  selected,
  onToggle,
}: CategoryPickerProps) {
  const [newCategory, setNewCategory] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const builtIns: readonly string[] = CHALLENGE_CATEGORIES;
  const extraCustom = customCategories.filter((c) => !builtIns.includes(c));
  const allCategories = [...builtIns, ...extraCustom];

  function handleAdd() {
    const name = newCategory.trim();
    if (!name) return;
    setError(null);
    startTransition(async () => {
      const result = await addCustomCategoryAction({ name });
      if (!result.success) {
        setError(result.error);
        return;
      }
      if (!customCategories.includes(result.name)) {
        onCustomCategoriesChange([...customCategories, result.name]);
      }
      if (!selected.includes(result.name)) {
        onToggle(result.name);
      }
      setNewCategory("");
    });
  }

  function handleRemove(name: string) {
    startTransition(async () => {
      await deleteCustomCategoryAction(name);
      onCustomCategoriesChange(customCategories.filter((c) => c !== name));
      if (selected.includes(name)) onToggle(name);
    });
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {allCategories.map((type) => {
          const isSelected = selected.includes(type);
          return (
            <button
              key={type}
              type="button"
              onClick={() => onToggle(type)}
              aria-pressed={isSelected}
              className={cn(
                "relative flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm text-left transition-all duration-150",
                isSelected
                  ? "bg-primary text-primary-foreground border-primary shadow-glow"
                  : "border-input bg-background hover:border-primary/50 hover:bg-accent"
              )}
            >
              <span
                className={cn(
                  "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                  isSelected ? "border-primary-foreground bg-primary-foreground/20" : "border-muted-foreground/40"
                )}
              >
                {isSelected && <Check className="h-3 w-3" />}
              </span>
              <span className="truncate flex-1">{type}</span>
              {extraCustom.includes(type) && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove(type);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.stopPropagation();
                      e.preventDefault();
                      handleRemove(type);
                    }
                  }}
                  aria-label={`Remove ${type}`}
                  className={cn(
                    "shrink-0 rounded-full p-0.5",
                    isSelected ? "hover:bg-primary-foreground/20" : "hover:bg-destructive/10 hover:text-destructive"
                  )}
                >
                  <X className="h-3.5 w-3.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2 max-w-sm">
        <Input
          placeholder="Add your own category..."
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
        />
        <Button type="button" size="sm" variant="outline" onClick={handleAdd} disabled={isPending || !newCategory.trim()}>
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Add
        </Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
