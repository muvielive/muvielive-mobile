
import { Alert, Platform } from 'react-native';
import { Dirs, FileSystem } from 'react-native-file-access';

type Media = {
  id: string;
  url: string;
  mime_type?: string;
  original_name?: string;
};

export const DownloadMedia = async (media: Media) => {
  try {
    if (!media.url) {
      Alert.alert('Download failed', 'Media URL is missing.');
      return;
    }

    const extension =
      media.mime_type?.split('/')[1]?.split(';')[0] || 'jpg';

    const fileName = (
      media.original_name ||
      `muvielive_${media.id}.${extension}`
    ).replace(/[<>:"/\\|?*]/g, '_');

    const localPath = `${Dirs.CacheDir}/${fileName}`;

    // Download media
    const response = await FileSystem.fetch(
      media.url,
      { path: localPath },
    );

    if (!response.ok) {
      throw new Error(`Download failed. HTTP ${response.status}`);
    }

    if (Platform.OS === 'android') {
      // Save to public Android storage
      const folder =
        media.mime_type?.startsWith('image/')
          ? 'images'
          : media.mime_type?.startsWith('video/')
            ? 'video'
            : 'downloads';

      await FileSystem.cpExternal(
        localPath,
        fileName,
        folder,
      );

      Alert.alert(
        'Download complete',
        `${fileName} saved successfully.`,
      );
    } else {
      // Save inside MuvieLive app Documents
      const destination = `${Dirs.DocumentDir}/${fileName}`;

      await FileSystem.cp(localPath, destination);

      Alert.alert(
        'Download complete',
        `${fileName} saved to MuvieLive documents.`,
      );
    }

    // Remove temporary cache file
    await FileSystem.unlink(localPath);

  } catch (error) {
    console.log('Media download error:', error);

    Alert.alert(
      'Download failed',
      'Unable to download this media. Please try again.',
    );
  }
};
