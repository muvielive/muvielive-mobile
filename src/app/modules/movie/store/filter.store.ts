import { create } from 'zustand';

import type { Movie, MoviesData } from '../api/movie.types';

interface MovieState {
    movies: Movie[];
    identifier: string | null | undefined;
    total: number;
    size: number;

    selectedMovie: Movie | null;

    setMovies: (data: MoviesData) => void;
    setSelectedMovie: (movie: Movie | null) => void;
    clearMovies: () => void;
}

export const useMovieFilterStore = create<MovieState>((set) => ({
    movies: [],
    identifier: '',
    total: 0,
    size: 20,

    selectedMovie: null,

    setMovies: (data) =>
        set({
            movies: data.items,
            identifier: data.identifier,
            total: data.total,
            size: data.size,
        }),

    setSelectedMovie: (movie) =>
        set({
            selectedMovie: movie,
        }),

    clearMovies: () =>
        set({
            movies: [],
            identifier: '',
            total: 0,
            size: 20,
            selectedMovie: null,
        }),
}));