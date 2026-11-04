import React from 'react';

import { MovieRow } from '../../movie/components/MovieRow';

import { useFilterMovies } from '../../movie/hooks';

export function Action() {

    const {
        movies,
        isLoading,
        isError,
    } = useFilterMovies('action', 20);
    return (
        <MovieRow
            title="Action Movies"
            movies={movies}
            isLoading={isLoading}
        />
    )

}