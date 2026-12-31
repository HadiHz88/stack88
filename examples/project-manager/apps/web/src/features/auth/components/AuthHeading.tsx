import { Text } from '@project-manager/ui';

type Props = {
  title: string;
  subtitle: string;
};

export function AuthHeading({ title, subtitle }: Props) {
  return (
    <div className="space-y-1.5">
      <Text render={(props) => <h1 {...props}>{props.children}</h1>} variant="title">
        {title}
      </Text>
      <Text tone="muted" variant="body">
        {subtitle}
      </Text>
    </div>
  );
}
