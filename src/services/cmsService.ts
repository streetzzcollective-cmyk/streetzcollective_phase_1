import { supabase } from '@/lib/supabase';

export interface Banner {
  id: string;
  title: string;
  description?: string;
  image_url: string;
  link_url?: string;
  position: string;
  is_active: boolean;
  start_date?: string;
  end_date?: string;
  order: number;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  featured_image?: string;
  author_id: string;
  category: string;
  tags: string[];
  status: 'draft' | 'published' | 'archived';
  published_at?: string;
  views: number;
}

export interface Page {
  id: string;
  title: string;
  slug: string;
  content: string;
  meta_title?: string;
  meta_description?: string;
  is_published: boolean;
}

class CMSService {
  // ===== BANNERS =====
  
  // Get active banners
  async getActiveBanners(position?: string) {
    const now = new Date().toISOString();
    
    let query = supabase
      .from('banners')
      .select('*')
      .eq('is_active', true)
      .or(`start_date.is.null,start_date.lte.${now}`)
      .or(`end_date.is.null,end_date.gte.${now}`);

    if (position) {
      query = query.eq('position', position);
    }

    const { data, error } = await query.order('order');

    if (error) throw error;
    return data;
  }

  // Get all banners (admin)
  async getAllBanners() {
    const { data, error } = await supabase
      .from('banners')
      .select('*')
      .order('order');

    if (error) throw error;
    return data;
  }

  // Create banner
  async createBanner(bannerData: Omit<Banner, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('banners')
      .insert([bannerData])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Update banner
  async updateBanner(bannerId: string, updates: Partial<Banner>) {
    const { data, error } = await supabase
      .from('banners')
      .update(updates)
      .eq('id', bannerId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Delete banner
  async deleteBanner(bannerId: string) {
    const { error } = await supabase
      .from('banners')
      .delete()
      .eq('id', bannerId);

    if (error) throw error;
  }

  // ===== BLOG POSTS =====

  // Get published blog posts
  async getBlogPosts(filters?: {
    category?: string;
    tag?: string;
    author_id?: string;
    limit?: number;
  }) {
    let query = supabase
      .from('blog_posts')
      .select(`
        *,
        author:user_profiles(full_name, avatar_url)
      `)
      .eq('status', 'published')
      .order('published_at', { ascending: false });

    if (filters?.category) {
      query = query.eq('category', filters.category);
    }

    if (filters?.tag) {
      query = query.contains('tags', [filters.tag]);
    }

    if (filters?.author_id) {
      query = query.eq('author_id', filters.author_id);
    }

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data;
  }

  // Get blog post by slug
  async getBlogPostBySlug(slug: string) {
    const { data, error } = await supabase
      .from('blog_posts')
      .select(`
        *,
        author:user_profiles(full_name, avatar_url, email)
      `)
      .eq('slug', slug)
      .eq('status', 'published')
      .single();

    if (error) throw error;

    // Increment view count
    await this.incrementBlogViews(data.id);

    return data;
  }

  // Increment blog post views
  async incrementBlogViews(postId: string) {
    const { error } = await supabase.rpc('increment_blog_views', {
      post_id: postId,
    });

    if (error) console.error('Failed to increment views:', error);
  }

  // Get related blog posts
  async getRelatedPosts(postId: string, limit = 3) {
    // Get the current post's category and tags
    const { data: currentPost } = await supabase
      .from('blog_posts')
      .select('category, tags')
      .eq('id', postId)
      .single();

    if (!currentPost) return [];

    // Find posts with same category or overlapping tags
    const { data, error } = await supabase
      .from('blog_posts')
      .select(`
        *,
        author:user_profiles(full_name, avatar_url)
      `)
      .eq('status', 'published')
      .neq('id', postId)
      .or(`category.eq.${currentPost.category},tags.ov.{${currentPost.tags.join(',')}}`)
      .order('published_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data;
  }

  // Search blog posts
  async searchBlogPosts(query: string) {
    const { data, error } = await supabase
      .from('blog_posts')
      .select(`
        *,
        author:user_profiles(full_name, avatar_url)
      `)
      .eq('status', 'published')
      .or(`title.ilike.%${query}%,content.ilike.%${query}%,excerpt.ilike.%${query}%`)
      .order('published_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  // Get blog categories
  async getBlogCategories() {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('category')
      .eq('status', 'published');

    if (error) throw error;

    const categories = [...new Set(data?.map(post => post.category))];
    return categories;
  }

  // Get popular tags
  async getPopularTags(limit = 20) {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('tags')
      .eq('status', 'published');

    if (error) throw error;

    const tagCounts: Record<string, number> = {};
    data?.forEach(post => {
      post.tags.forEach((tag: string) => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });

    return Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([tag, count]) => ({ tag, count }));
  }

  // Admin: Create blog post
  async createBlogPost(postData: Omit<BlogPost, 'id' | 'created_at' | 'updated_at' | 'views'>) {
    const { data, error } = await supabase
      .from('blog_posts')
      .insert([{
        ...postData,
        views: 0,
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Admin: Update blog post
  async updateBlogPost(postId: string, updates: Partial<BlogPost>) {
    const { data, error } = await supabase
      .from('blog_posts')
      .update(updates)
      .eq('id', postId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Admin: Delete blog post
  async deleteBlogPost(postId: string) {
    const { error } = await supabase
      .from('blog_posts')
      .delete()
      .eq('id', postId);

    if (error) throw error;
  }

  // Admin: Get all blog posts (including drafts)
  async getAllBlogPosts() {
    const { data, error } = await supabase
      .from('blog_posts')
      .select(`
        *,
        author:user_profiles(full_name)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  // ===== PAGES =====

  // Get page by slug
  async getPageBySlug(slug: string) {
    const { data, error } = await supabase
      .from('pages')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .single();

    if (error) throw error;
    return data;
  }

  // Get all published pages
  async getPublishedPages() {
    const { data, error } = await supabase
      .from('pages')
      .select('id, title, slug')
      .eq('is_published', true)
      .order('title');

    if (error) throw error;
    return data;
  }

  // Admin: Get all pages
  async getAllPages() {
    const { data, error } = await supabase
      .from('pages')
      .select('*')
      .order('title');

    if (error) throw error;
    return data;
  }

  // Admin: Create page
  async createPage(pageData: Omit<Page, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('pages')
      .insert([pageData])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Admin: Update page
  async updatePage(pageId: string, updates: Partial<Page>) {
    const { data, error } = await supabase
      .from('pages')
      .select()
      .update(updates)
      .eq('id', pageId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Admin: Delete page
  async deletePage(pageId: string) {
    const { error } = await supabase
      .from('pages')
      .delete()
      .eq('id', pageId);

    if (error) throw error;
  }

  // Generate slug from title
  generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-')
      .trim();
  }
}

export const cmsService = new CMSService();
