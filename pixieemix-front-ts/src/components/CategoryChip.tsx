import type { Category } from '../types';

export default function CategoryChip({ category }: { category: Category }) {
  return (
    <span className="category" style={{ background: category.color }}>
      {category.name}
    </span>
  );
}
