import { Callout } from '@stack88/ui';

export function CalloutExample() {
  return (
    <div className="flex flex-col gap-3">
      <Callout>Only admins can see this page.</Callout>
      <Callout variant="info">A confirmation link is on its way to ada@example.com.</Callout>
      <Callout variant="success">Your domain is connected.</Callout>
      <Callout variant="warning">This account has no recovery email. Add one in settings.</Callout>
      <Callout alert={false} variant="danger">
        The last payment failed. Update your card to keep the project.
      </Callout>
    </div>
  );
}
