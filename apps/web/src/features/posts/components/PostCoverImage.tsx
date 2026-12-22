import type { ReactNode } from 'react';

type Props = {
  url: string | undefined;
  alt: string;
  children?: ReactNode;
};

// The frame has its size before the image has loaded, so nothing below it moves.
export function PostCoverImage({ url, alt, children }: Props) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-xl bg-surface-subtle">
      {url === undefined ? null : (
        <img alt={alt} className="size-full object-cover" decoding="async" src={url} />
      )}
      {children}
    </div>
  );
}
