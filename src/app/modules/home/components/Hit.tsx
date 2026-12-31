import React from 'react';

import { MovieRow } from '../../movie/components/MovieRow';

import { useFilterMovies } from '../../movie/hooks';
import { HorizontalMovieSkeleton } from '../../../components/ui/loaders/MovieSkeleton';
import { Text, View } from 'react-native';

export function Hit() {

    const {
        movies,
        isLoading,
        isError,
    } = useFilterMovies('hit', 20);
    return (
        isLoading ?
            <>
                <View className="mb-4 flex-row items-center px-4"
                >
                    <Text className="text-2xl font-sf-pro text-white"
                    >
                        Must-See Hits
                    </Text>

                    <Text className="ml-2 text-4xl text-white">
                        ›
                    </Text>
                </View>

                <HorizontalMovieSkeleton
                    count={5}
                    posterWidth={125}
                    posterHeight={185}
                    showTitle={false}
                />
            </>
            : 
            <MovieRow
                title="Must-See Hits"
                movies={movies}
                isLoading={isLoading}
            />
    )

}