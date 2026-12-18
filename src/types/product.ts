/** Gender enum for API: 0 = Women, 1 = Men, 2 = Unisex. Required for admin product create/update. */
export const Gender = {
  Women: 0,
  Men: 1,
  Unisex: 2,
} as const;

export type Gender = (typeof Gender)[keyof typeof Gender];

/** API returns/expects gender as lowercase string "women" | "men" | "unisex". */
export const GENDER_API_VALUES = {
  [Gender.Women]: "women",
  [Gender.Men]: "men",
  [Gender.Unisex]: "unisex",
} as const;

/** Map API response (e.g. "men", "women", "unisex" or 0, 1, 2) to our Gender enum. */
export function genderFromApi(value: unknown): Gender {
  if (value === Gender.Women || value === Gender.Men || value === Gender.Unisex)
    return value;
  const s = String(value).toLowerCase();
  if (s === "men") return Gender.Men;
  if (s === "women") return Gender.Women;
  if (s === "unisex") return Gender.Unisex;
  const n = Number(value);
  if (n === Gender.Men) return Gender.Men;
  if (n === Gender.Women) return Gender.Women;
  if (n === Gender.Unisex) return Gender.Unisex;
  return Gender.Women;
}

/** Map our Gender to API request value ("women" | "men" | "unisex"). */
export function genderToApi(g: Gender): string {
  return GENDER_API_VALUES[g];
}

/** Select options for admin product form (create/update). */
export const GENDER_OPTIONS: { label: string; value: Gender }[] = [
  { label: "Women", value: Gender.Women },
  { label: "Men", value: Gender.Men },
  { label: "Unisex", value: Gender.Unisex },
];

/** Labels for display in admin (English). */
export const GENDER_LABELS: Record<Gender, string> = {
  [Gender.Women]: "Women",
  [Gender.Men]: "Men",
  [Gender.Unisex]: "Unisex",
};

/** i18n keys for product page gender tag (use with t()). */
export const GENDER_I18N_KEYS: Record<Gender, string> = {
  [Gender.Women]: "product.genderWomen",
  [Gender.Men]: "product.genderMen",
  [Gender.Unisex]: "product.genderUnisex",
};

export function isGender(value: unknown): value is Gender {
  if (value === Gender.Women || value === Gender.Men || value === Gender.Unisex)
    return true;
  const n = Number(value);
  return n === Gender.Women || n === Gender.Men || n === Gender.Unisex;
}

/** Admin list: ProductCardAdmin */
export type ProductCardAdmin = {
  id: string;
  name?: string | null;
  nameHy?: string | null;
  nameEn?: string | null;
  nameRu?: string | null;
  slug?: string | null;
  gender?: Gender;
  category?: string | null;
  categoryName?: string | null;
  collectionId?: string | null;
  collectionName?: string | null;
  price?: number;
  mainImageUrl?: string | null;
  tags?: string[] | null;
  isActive?: boolean;
  inStock?: boolean;
  isNew?: boolean;
  createdAt?: string | null;
  /** Bestseller/featured; set via PUT .../featured */
  isBestSeller?: boolean;
};

export type PagedProductsAdminResponse = {
  items: ProductCardAdmin[] | null;
  page: number;
  pageSize: number;
  total: number;
};

/** Admin GET /v1/admin/products/{id} (ProductDetailsPublic) */
export type ProductDetailsPublic = {
  id: string;
  slug?: string | null;
  name?: string | null;
  nameHy?: string | null;
  nameEn?: string | null;
  nameRu?: string | null;
  gender?: Gender;
  category?: string | null;
  categoryName?: string | null;
  categoryNameHy?: string | null;
  categoryNameEn?: string | null;
  categoryNameRu?: string | null;
  collectionId?: string | null;
  collectionName?: string | null;
  collectionNameHy?: string | null;
  collectionNameEn?: string | null;
  collectionNameRu?: string | null;
  price?: number;
  mainImageUrl?: string | null;
  descriptionHy?: string | null;
  descriptionEn?: string | null;
  descriptionRu?: string | null;
  description?: string | null;
  storyHy?: string | null;
  storyEn?: string | null;
  storyRu?: string | null;
  story?: string | null;
  images?: ProductImage[] | null;
  storyImages?: StoryImageDto[] | null;
  tags?: string[] | null;
  isActive?: boolean;
  inStock?: boolean;
  isNew?: boolean;
  createdAt?: string | null;
};

export type ProductImage = {
  id: string;
  url?: string | null;
  isMain?: boolean;
};

export type StoryImageDto = {
  id: string;
  url?: string | null;
};

/** Admin POST /v1/admin/products (multipart) → CreateProductResponse */
export type CreateProductResponse = {
  id: string;
};

/** Admin PUT /v1/admin/products/{id} (JSON body) */
export type CreateProductRequest = {
  nameHy?: string | null;
  nameEn?: string | null;
  nameRu?: string | null;
  slug?: string | null;
  gender?: Gender;
  category?: string;
  price?: number;
  descriptionHy?: string | null;
  descriptionEn?: string | null;
  descriptionRu?: string | null;
  storyHy?: string | null;
  storyEn?: string | null;
  storyRu?: string | null;
  isActive?: boolean;
  inStock?: boolean;
  isNew?: boolean;
  tags?: string[] | null;
};

/** Admin PATCH /v1/admin/products/{id}/status */
export type UpdateProductStatusRequest = {
  isActive: boolean;
};

/** Admin GET products query params (exact API names) */
export type AdminProductsListParams = {
  Gender?: string;
  Category?: string;
  CategoryId?: string;
  Search?: string;
  IsActive?: string;
  Page?: string;
  PageSize?: string;
};

/** Public GET /v1/products and GET /v1/bestsellers list item */
export type ProductCardPublic = {
  id: string;
  slug?: string | null;
  name?: string | null;
  nameHy?: string | null;
  nameEn?: string | null;
  nameRu?: string | null;
  gender?: Gender;
  category?: string | null;
  categoryName?: string | null;
  /** Localized category labels when API omits legacy `categoryName`. */
  categoryNameHy?: string | null;
  categoryNameEn?: string | null;
  categoryNameRu?: string | null;
  collectionId?: string | null;
  collectionName?: string | null;
  collectionNameHy?: string | null;
  collectionNameEn?: string | null;
  collectionNameRu?: string | null;
  price?: number;
  mainImageUrl?: string | null;
  isActive?: boolean;
  inStock?: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  /** Optional for mocks / backward compat */
  description?: string | null;
};

export type PagedProductsPublicResponse = {
  items: ProductCardPublic[] | null;
  page: number;
  pageSize: number;
  total: number;
};

/** Public catalog list item; alias for ProductCardPublic */
export type Product = ProductCardPublic;

/** Public GET /v1/products query params */
export type ProductListParams = {
  Gender?: string;
  Category?: string;
  CategoryId?: string;
  ProductType?: string;
  CollectionId?: string;
  New?: string;
  SortBy?: string;
  SortOrder?: string;
  Search?: string;
  MinPrice?: string;
  MaxPrice?: string;
  Page?: string;
  PageSize?: string;
  /** "true": only products in a running sale */
  OnSale?: string;
  /** Only the products of this running sale */
  SaleId?: string;
};

export type ProductListResponse = PagedProductsPublicResponse;

/** GET /v1/bestsellers response */
export type BestsellersResponse = {
  items: ProductCardPublic[] | null;
};
