export const blogPhotoMaxBytes = 640 * 1024;

export function blogPhotoUrl(api, post) {
  if (!post?.photoAlt) return undefined;
  const revision = encodeURIComponent(post.updatedAt ?? post.publishedAt);
  return `${api}/api/blog?photo=${post.id}&revision=${revision}`;
}
