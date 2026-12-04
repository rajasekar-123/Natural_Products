import { create } from 'zustand'
import blogs from '@/data/blogs.json'
import banners from '@/data/banners.json'
import reviews from '@/data/reviews.json'
import content from '@/data/content.json'
import type { Blog, Banner, Review, Content } from '@/types'
import { withPersist } from './persist'
interface S {
  blogs: Blog[]; banners: Banner[]; reviews: Review[]; content: Content
  upsertBlog: (b: Blog) => void; removeBlog: (id: string) => void
  setBanners: (b: Banner[]) => void; addReview: (r: Review) => void
  setContent: (fn: (c: Content) => Content) => void
}
export const useContentStore = create<S>()(withPersist<S>('content', (set) => ({
  blogs: blogs as Blog[], banners: banners as Banner[], reviews: reviews as Review[], content: content as Content,
  upsertBlog: (b) => set((s) => ({ blogs: s.blogs.some((x) => x.id === b.id) ? s.blogs.map((x) => (x.id === b.id ? b : x)) : [b, ...s.blogs] })),
  removeBlog: (id) => set((s) => ({ blogs: s.blogs.filter((b) => b.id !== id) })),
  setBanners: (banners) => set({ banners }),
  addReview: (r) => set((s) => ({ reviews: [r, ...s.reviews] })),
  setContent: (fn) => set((s) => ({ content: fn(s.content) })),
})))
