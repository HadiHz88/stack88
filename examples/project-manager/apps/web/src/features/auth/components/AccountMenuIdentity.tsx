import { Avatar, Text } from '@project-manager/ui';

type AccountMenuIdentityProps = {
  name: string;
  email: string;
  image?: string | null;
};

export function AccountMenuIdentity({ name, email, image }: AccountMenuIdentityProps) {
  return (
    <div className="flex items-center gap-3 px-2.5 py-2">
      <Avatar name={name} size="lg" src={image} />
      <div className="min-w-0">
        <Text className="truncate" render={<p />} variant="label">
          {name}
        </Text>
        <Text className="truncate rtl:text-right" dir="ltr" render={<p />} variant="caption">
          {email}
        </Text>
      </div>
    </div>
  );
}
