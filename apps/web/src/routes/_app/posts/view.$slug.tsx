import { createFileRoute } from '@tanstack/react-router';

import { PostArticle } from '$/features/posts/components/PostArticle';
import { PostBreadcrumbs } from '$/features/posts/components/PostBreadcrumbs';
import { postQueryOptions } from '$/features/posts/queries/posts.queries';
import { i18n } from '$/lib/i18n/i18n';
import { queryOrNotFound } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_app/posts/view/$slug')({
  loader: ({ context, params }) =>
    queryOrNotFound(context.queryClient, postQueryOptions(params.slug)),
  head: ({ loaderData }) => pageTitle(loaderData?.title ?? i18n.t('posts')),
  component: PostPage,
});

function PostPage() {
  const { slug } = Route.useParams();
  const { session } = Route.useRouteContext();

  return (
    <div className="max-w-3xl space-y-6">
      <PostBreadcrumbs slug={slug} />
      <PostArticle slug={slug} viewer={session.user} />
    </div>
  );
}
