import { getCollection } from 'astro:content';
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const blog = await getCollection('blog');
  return rss({
    title: 'Italia Personal Finance Blog',
    description: 'Italia Personal Finance Blog',
    stylesheet: false,
    site: context.site ?? import.meta.env.SITE,
    items: blog.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: `/blog/${post.id}/`,
    })),
    customData: '<language>it-it</language>',
  });
}
