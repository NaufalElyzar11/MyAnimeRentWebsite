/** Bentuk data mengikuti RPC publik di supabase/migrations (bukan tebakan sisi web). */
export type ProductCard = {
  product_id: string;
  product_slug: string;
  store_slug: string;
  store_name: string;
  city_code: string;
  city_name: string;
  ships_intercity: boolean;
  title: string;
  character_name: string | null;
  franchise_name: string | null;
  sizes: string[];
  price_idr: number | null;
  duration_days: number | null;
  deposit_idr: number | null;
  cover_path: string | null;
  updated_at: string;
};

export type Price = {
  amount_idr: number;
  duration_days: number;
  extra_day_idr: number | null;
  deposit_idr: number | null;
};

export type ProductDetail = {
  id: string;
  slug: string;
  title: string;
  character: string | null;
  franchise: string | null;
  description: string | null;
  package_contents: string[] | null;
  size_notes: string | null;
  updated_at: string;
  variants: { id: string; size: string; measurements_cm: Record<string, number> | null }[];
  images: { path: string; alt: string | null }[];
  price: Price | null;
  store: {
    slug: string;
    name: string;
    city: string;
    ships_intercity: boolean;
    whatsapp: string | null;
  };
};

export type BusySpan = { start: string; end_exclusive: string };

export type VariantAvailability = {
  variant_id: string;
  size: string;
  units: number;
  busy: BusySpan[];
  status: 'booked' | 'no_schedule' | 'not_rentable' | null;
};

export type Availability = {
  today: string;
  from: string;
  to_exclusive: string;
  calendar_active: boolean;
  calendar_updated_at: string | null;
  variants: VariantAvailability[];
};

export type StoreListItem = {
  slug: string;
  name: string;
  city: string;
  description: string | null;
  ships_intercity: boolean;
  product_count: number;
  cover_path: string | null;
};

export type StoreProfile = {
  slug: string;
  name: string;
  city: string;
  description: string | null;
  policies: string | null;
  ships_intercity: boolean;
  shipping_notes: string | null;
  whatsapp: string | null;
};

export type RequestStatus = 'submitted' | 'responded' | 'accepted' | 'declined' | 'cancelled' | 'expired';

export type MyRequest = {
  id: string;
  request_code: string;
  status: RequestStatus;
  revision: number;
  product_id: string;
  product_title: string;
  store_slug: string;
  store_name: string;
  size: string | null;
  rent_start: string;
  rent_end_exclusive: string;
  note: string | null;
  cover_path: string | null;
  store_whatsapp: string | null;
  order: { total_rent_idr: number; deposit_idr: number } | null;
};

export type RequestMessage = {
  id: string;
  author_role: 'renter' | 'store';
  body: string;
  created_at: string;
};
