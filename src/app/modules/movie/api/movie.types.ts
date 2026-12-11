export interface MovieDetails {
  id: string;
  movie_id: string;

  original_title: string;
  tagline: string;
  overview: string;
  genre: string;
  country: string;
  language: string;
  age_rating: string;

  poster: string;
  thumb: string;
  backdrop: string;
  trailer: string;
  trailer_thumbnail: string;

  release_date: string;
  runtime_minutes: number;

  budget: string;
  revenue: string;

  imdb_rating: string;
  imdb_votes: number;

  tmdb_rating: string;
  tmdb_votes: number;

  imdb_id: string;
  tmdb_id: string;

  original_language: string;
  homepage: string;
  website: string;

  keywords: string;
  production_companies: string;
  production_countries: string;
  spoken_languages: string;

  created_at: string;
  updated_at: string;
}

export interface MovieCrew {
  id: string;
  movie_id: string;
  key: string;
  value: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface MovieCast {
  id: string;
  key: string;
  value: string;
  role_name: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Movie {
  id: string;
  title: string;
  slug: string;
  description: string;
  poster: string;
  rental_price: string;
  price: string;
  currency: string;

  extension_price: string;
  rental_hours: number;
  extension_hours: number;

  status: string;

  poster_url: string;
  thumbnail_url: string;

  details: MovieDetails;
  crews: MovieCrew[];
  casts: MovieCast[];

  created_at: string;
  updated_at: string;
}

export interface MoviesData {
  items: Movie[];
  identifier: string | null | undefined;
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface MoviesResponse {
  success: boolean;
  message: string;
  data: MoviesData;
}

export interface MovieFavoritesResponse {
  success: boolean;
  message: string;
  data: MovieFavorite[];
}

export interface MovieResponse {
  success: boolean;
  message: string;
  data: Movie;
}

export interface MovieVideo {
  url: string;
  expires_in: number;
}

export interface MovieVideoResponse {
  success: boolean;
  message: string;
  data: MovieVideo;
}

export interface MovieRental {
  id: string;
  movie_id: string;
  status: string;
  starts_at: string;
  expires_at: string;
  extension_expires_at: string;
  movie: Movie
}

export interface MovieRentalResponse {
  success: boolean,
  message: string,
  data: MovieRental;
}

export interface MovieRentalAccess {
  id: string;
  movie_id: string;
  status: string;
  starts_at: string;
  expires_at: string;
  extension_expires_at: string;
  message: string | null | undefined;
}

export interface MovieRentalAccessResponse {
  success: boolean,
  message: string,
  data: MovieRentalAccess;
}

export interface MovieRentalsResponse {
  success: boolean;
  message: string;
  data: MovieRental[];
}

export interface MovieFavorite {
  id: string;
  movie_id: string;
  user_id: string;
  movie: Movie
}

export interface MovieFavoriteResponse {
  success: boolean,
  message: string,
  data: MovieFavorite;
}

export interface MovieCart {
  id: string;
  movie_id: string;
  user_id: string;
  movie: Movie;
}

export interface MovieCartResponse {
  success: boolean;
  message: string;
  data: MovieCart;
}

export interface MovieCartsResponse {
  success: boolean;
  message: string;
  data: MovieCart[];
}


export interface MovieWatchProgressUpdate {
  movie_id: string;
  movie_episode_id?: string;
  progress_seconds?: number;
  is_completed?: boolean;
}

export interface MovieWatchProgress {
  id?: string;
  movie_id: string;
  movie_episode_id?: string | null;
  progress_seconds: number;
  is_completed: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface MovieWatchProgressResponse {
  success: boolean;
  message: string;
  data: MovieWatchProgress;
}
