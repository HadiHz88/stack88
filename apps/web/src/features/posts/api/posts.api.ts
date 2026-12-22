import { categoriesContract, postsContract } from '@stack88/contracts';
import {
  PAGE_SIZE_MAX,
  type CategoryPage,
  type CreatePostInput,
  type Post,
  type PostPage,
} from '@stack88/schemas';

import type { MyPostsListQuery, PostsListQuery } from '$/features/posts/model/posts.types';
import { callEndpoint } from '$/lib/api-client';

export function listPosts(query: PostsListQuery, signal?: AbortSignal): Promise<PostPage> {
  return callEndpoint(postsContract.list, { query, signal });
}

export function listMyPosts(query: MyPostsListQuery, signal?: AbortSignal): Promise<PostPage> {
  return callEndpoint(postsContract.listMine, { query, signal });
}

export function getPost(slug: string, signal?: AbortSignal): Promise<Post> {
  return callEndpoint(postsContract.getBySlug, { params: { slug }, signal });
}

export function createPost(body: CreatePostInput): Promise<Post> {
  return callEndpoint(postsContract.create, { body });
}

export function updatePost(id: string, body: CreatePostInput): Promise<Post> {
  return callEndpoint(postsContract.update, { params: { id }, body });
}

export function deletePost(id: string): Promise<Post> {
  return callEndpoint(postsContract.remove, { params: { id } });
}

export function searchPostCategories(q: string, signal?: AbortSignal): Promise<CategoryPage> {
  return callEndpoint(categoriesContract.list, { query: { q }, signal });
}

export function listPostCategories(signal?: AbortSignal): Promise<CategoryPage> {
  return callEndpoint(categoriesContract.list, { query: { pageSize: PAGE_SIZE_MAX }, signal });
}
