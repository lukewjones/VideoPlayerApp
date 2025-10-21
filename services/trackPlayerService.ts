import MusicControl from 'react-native-music-control';

export function setupMusicControl() {
  try {
    MusicControl.enableBackgroundMode(true);

    // Enable control buttons
    MusicControl.enableControl('play', true);
    MusicControl.enableControl('pause', true);
    MusicControl.enableControl('stop', false);
    MusicControl.enableControl('nextTrack', false);
    MusicControl.enableControl('previousTrack', false);
    
    // iOS specific - 15 second skip buttons
    MusicControl.enableControl('seekForward', true, { interval: 15 });
    MusicControl.enableControl('seekBackward', true, { interval: 15 });
    MusicControl.enableControl('seek', true);
    MusicControl.enableControl('skipForward', true, { interval: 15 });
    MusicControl.enableControl('skipBackward', true, { interval: 15 });

    // Android specific  
    MusicControl.enableControl('setRating', false);
    MusicControl.enableControl('volume', true);
    MusicControl.enableControl('remoteVolume', false);

    // Set notification color (Android only)
    MusicControl.setNowPlaying({
      color: 0x000000,
    });
  } catch (error) {
    console.error('Error setting up MusicControl:', error);
  }
}

export function updateNowPlaying(
  title: string,
  artist: string = 'VideoPlayerApp',
  duration: number = 0,
  elapsedTime: number = 0
) {
  try {
    console.log('[MusicControl] Setting now playing:', { title, artist, duration, elapsedTime });
    
    // Re-enable all controls when setting now playing info
    MusicControl.enableControl('play', true);
    MusicControl.enableControl('pause', true);
    MusicControl.enableControl('seek', true); // Enable scrubber/seek bar
    MusicControl.enableControl('seekForward', true, { interval: 15 });
    MusicControl.enableControl('seekBackward', true, { interval: 15 });
    MusicControl.enableControl('skipForward', true, { interval: 15 });
    MusicControl.enableControl('skipBackward', true, { interval: 15 });
    
    MusicControl.setNowPlaying({
      title: title || 'Video',
      artist: artist,
      duration: duration,
      elapsedTime: elapsedTime,
      color: 0x000000,
      // You can add artwork here if you have a poster image
      // artwork: 'https://example.com/artwork.jpg',
    });
  } catch (error) {
    console.error('Error updating now playing:', error);
  }
}

export function updatePlaybackState(isPlaying: boolean, currentTime: number = 0, duration: number = 0) {
  try {
    // IMPORTANT: Always use STATE_PLAYING to keep controls visible
    // Use rate 0.0 for paused, 1.0 for playing
    // STATE_PAUSED causes iOS to hide the controls
    console.log('[MusicControl] Updating playback state:', { isPlaying, currentTime, duration });
    
    MusicControl.updatePlayback({
      state: MusicControl.STATE_PLAYING, // Always PLAYING to keep controls visible
      elapsedTime: currentTime,
      duration: duration, // Include duration for scrubber
      rate: isPlaying ? 1.0 : 0.0, // 0 = paused, 1 = playing
    });
  } catch (error) {
    console.error('Error updating playback state:', error);
  }
}

export function updateElapsedTime(elapsedTime: number, isPlaying: boolean = true, duration: number = 0) {
  try {
    MusicControl.updatePlayback({
      state: MusicControl.STATE_PLAYING, // Always keep as playing for controls to stay
      elapsedTime: elapsedTime,
      duration: duration, // Include duration for scrubber to work
      rate: isPlaying ? 1.0 : 0.0, // Rate determines play/pause icon
    });
  } catch (error) {
    // Silently fail to avoid spam
  }
}

export function resetMusicControl() {
  try {
    MusicControl.resetNowPlaying();
  } catch (error) {
    console.error('Error resetting MusicControl:', error);
  }
}

