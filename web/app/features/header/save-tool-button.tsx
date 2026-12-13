import { Star } from 'lucide-react';
import { Button } from '#/components/ui/button.tsx';
import { headerText } from './text.ts';
import { toggleFavorite, useFavoriteIds } from './use-favorites.ts';

export function SaveToolButton({ id, title }: { id: string; title: string }) {
  const saved = useFavoriteIds().includes(id);
  const label = saved
    ? headerText.unsaveTool(title)
    : headerText.saveTool(title);
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-pressed={saved}
      aria-label={label}
      className={saved ? 'text-foreground' : 'text-muted-foreground'}
      onClick={() => toggleFavorite(id)}
    >
      <Star aria-hidden className={saved ? 'fill-current' : undefined} />
    </Button>
  );
}
