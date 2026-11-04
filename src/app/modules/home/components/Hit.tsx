import React from 'react';

import { MovieRow } from '../../movie/components/MovieRow';

import { useFilterMovies } from '../../movie/hooks';

export function Hit() {

    const {
        movies,
        isLoading,
        isError,
    } = useFilterMovies('hit', 20);
    return (
        <MovieRow
            title="Must-See Hits"
            movies={movies}
            isLoading={isLoading}
        />
    )

}