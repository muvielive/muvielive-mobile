import React from 'react';

import { MovieRow } from '../../movie/components/MovieRow';

import { useFilterMovies } from '../../movie/hooks';
import { HorizontalMovieSkeleton } from '../../../components/ui/loaders/MovieSkeleton';

export function Action() {

    const {
        movies,
        isLoading,
        isError,
    } = useFilterMovies('action', 20);
    return (
        isLoading ?
            <HorizontalMovieSkeleton
                count={5}
                posterWidth={135}
                posterHeight={190}
            />
            :
            <MovieRow
                title="Action Movies"
                movies={movies}
                isLoading={isLoading}
            />
    )

}