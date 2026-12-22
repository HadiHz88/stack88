import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { linkVariants } from '@stack88/ui';
import { ArrowLeftIcon } from '@stack88/ui/icons';

import { PostArticle } from '$/features/posts/components/PostArticle';
import { postQueryOptions } from '$/features/posts/queries/posts.queries';
import { i18n } from '$/lib/i18n/i18n';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_app/posts/view/$slug')({
  loader: async ({ context, params }) => {
    const options = postQueryOptions(params.slug);
    await prefetchQueryQuietly(context.queryClient, options);

    return context.queryClient.getQueryData(options.queryKey)?.title;
  },
  head: ({ loaderData }) => pageTitle(loaderData ?? i18n.t('posts')),
  component: PostPage,
});

function PostPage() {
  const { t } = useTranslation('posts');
  const { slug } = Route.useParams();
  const { session } = Route.useRouteContext();

  return (
    <div className="max-w-3xl space-y-6">
      <Link className={linkVariants({ size: 'md' })} to="/posts">
        <ArrowLeftIcon aria-hidden="true" className="size-4 rtl:-scale-x-100" />
        {t('view.back')}
      </Link>
      <PostArticle slug={slug} viewer={session.user} />
    </div>
  );
}
