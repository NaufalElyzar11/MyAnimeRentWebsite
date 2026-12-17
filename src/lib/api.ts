import { supabase, unwrap } from './supabase';
import type {
  Availability, MyRequest, ProductCard, ProductDetail, RequestMessage, StoreListItem, StoreProfile,
} from './types';

export const PAGE_SIZE = 24;

export type Profile = { display_name: string | null; phone: string | null };

/** Profil milik sendiri; dibatasi RLS, jadi hanya baris pemilik yang terbaca. */
export const getMyProfile = (userId: string) =>
  unwrap<Profile | null>(
    supabase().from('profiles').select('display_name, phone').eq('user_id', userId).maybeSingle(),
  );

export const saveMyProfile = (userId: string, profile: Profile) =>
  unwrap<null>(supabase().from('profiles').update(profile).eq('user_id', userId));


export type SearchParams = {
  q?: string;
  city?: string;
  size?: string;
  maxPrice?: number;
  shipping?: boolean;
  store?: string;
  limit?: number;
  offset?: number;
};

export const searchProducts = (p: SearchParams = {}) =>
  unwrap<ProductCard[]>(
    supabase().rpc('search_products', {
      p_query: p.q?.trim() || null,
      p_city_code: p.city || null,
      p_include_shipping: Boolean(p.shipping),
      p_size: p.size || null,
      p_max_price_idr: p.maxPrice ?? null,
      p_store_slug: p.store || null,
      p_limit: p.limit ?? PAGE_SIZE,
      p_offset: p.offset ?? 0,
    }),
  );

export const getProduct = (id: string) =>
  unwrap<ProductDetail | null>(supabase().rpc('get_public_product_by_id', { p_product_id: id }));

export const getAvailability = (productId: string, start?: string, endExclusive?: string) =>
  unwrap<Availability | null>(
    supabase().rpc('get_product_availability', {
      p_product_id: productId,
      p_days: 180,
      p_rent_start: start ?? null,
      p_rent_end_exclusive: endExclusive ?? null,
    }),
  );

export const listCities = () =>
  unwrap<{ code: string; name: string }[]>(supabase().from('cities').select('code, name').order('name'));

export const listStores = () =>
  unwrap<StoreListItem[]>(supabase().rpc('list_public_stores', { p_city_code: null, p_limit: 100 }));

export const getStore = (slug: string) =>
  unwrap<StoreProfile | null>(supabase().rpc('get_public_store', { p_slug: slug }));

export const listMyRequests = (id?: string) =>
  unwrap<MyRequest[]>(supabase().rpc('list_my_requests', { p_request_id: id ?? null, p_limit: 100 }));

export const listMessages = (requestId: string) =>
  unwrap<RequestMessage[]>(
    supabase()
      .from('request_messages')
      .select('id, author_role, body, created_at')
      .eq('request_id', requestId)
      .order('created_at'),
  );
