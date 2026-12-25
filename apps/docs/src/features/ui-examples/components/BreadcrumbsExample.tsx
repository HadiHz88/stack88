import { BreadcrumbItem, breadcrumbLinkVariants, Breadcrumbs } from '@stack88/ui';

const TRAIL = ['Projects', 'Atlas, the redesign of the customer portal'];

export function BreadcrumbsExample() {
  return (
    <Breadcrumbs className="min-w-0" label="Breadcrumb">
      {TRAIL.map((name) => (
        <BreadcrumbItem key={name}>
          <a className={breadcrumbLinkVariants()} href="#usage">
            {name}
          </a>
        </BreadcrumbItem>
      ))}
      <BreadcrumbItem current>Members</BreadcrumbItem>
    </Breadcrumbs>
  );
}
