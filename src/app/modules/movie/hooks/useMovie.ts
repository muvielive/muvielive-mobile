import { useQuery } from '@tanstack/react-query';
import { MovieApi } from '../api/movie.api';

export const useMovie = (movieId: string | null) => {
  return useQuery({
    queryKey: ['movie', movieId],

    queryFn: async () => {

      const response = await MovieApi.get(movieId!);

      return response;
    },

    enabled: !!movieId,

    select: (response) => response.data.data,
  });
};

export const useVideo = (movieId: string, videoName: string) => {
  return useQuery({
    queryKey: ['movie', movieId, videoName],

    queryFn: async () => {

      const response = await MovieApi.loadVideo(movieId!, videoName!);

      return response;
    },

    select: (response) => response.data.data,

    placeholderData: (previousData) => previousData,
  });
};

export const useStream = (movieId: string | undefined, resolution: string) => {
  return useQuery({
    queryKey: ['movie', movieId, resolution],

    queryFn: async () => {

      const response = await MovieApi.loadStream(movieId!, resolution!);

      return response;
    },

    select: (response) => response.data.data,

    placeholderData: (previousData) => previousData,
  });
};
