export type Rating = {
  rate: number;
  count: number;
};

export type Product = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: Rating;
};

export type ProductFilters = {
  category: string | null;
};

export type Page<T> = {
  items: T[];
  nextOffset: number | null;
};

export type ProductPage = Page<Product>;

export type ProductPageQuery = {
  filters: ProductFilters;
  offset: number;
  limit: number;
};

export type FetchProductPage = (query: ProductPageQuery) => Promise<ProductPage>;
