import { CATALOG_SECTIONS } from '$/features/ui-catalog/model/ui-catalog-sections.constants';

export function CatalogNav() {
  return (
    <nav aria-label="Sections" className="hidden lg:block">
      <ul className="sticky top-16 space-y-1 py-10">
        {CATALOG_SECTIONS.map((section) => (
          <li key={section.id}>
            <a
              className="block rounded-sm px-2 py-1 type-small text-muted transition-colors hover:bg-surface-subtle hover:text-ink"
              href={`#${section.id}`}
            >
              {section.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
