import React from 'react';

import { MovieRow } from '../../movie/components/MovieRow';

import { useFilterMovies } from '../../movie/hooks';

export function Trending() {

    const {
        movies,
        isLoading,
        isError,
    } = useFilterMovies('trending', 20);
    return (
        <MovieRow
            title="Trending Now"
            movies={movies}
            isLoading={isLoading}
        />
    )

}