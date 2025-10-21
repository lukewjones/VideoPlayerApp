import { resetMusicControl, updateElapsedTime, updateNowPlaying, updatePlaybackState } from '@/services/trackPlayerService';
import { VideoPlayer } from 'expo-video';
import { useEffect, useRef } from 'react';
import MusicControl, { Command } from 'react-native-music-control';

interface UseMusicControlProps {
  player: VideoPlayer;
  title?: string;
  uri: string;
  duration: number;
  isPlaying: boolean;
}

export function useMusicControl({
  player,
  title,
  uri,
  duration,
  isPlaying,
}: UseMusicControlProps) {
  const hasInitialized = useRef(false);

  // Initialize now playing info when component mounts or data changes
  useEffect(() => {
    if (duration > 0 && !hasInitialized.current) {
      updateNowPlaying(title || 'Video', 'VideoPlayerApp', duration, player.currentTime);
      hasInitialized.current = true;
    }
  }, [title, duration, player.currentTime, uri]);

  // Sync playback state
  useEffect(() => {
    if (hasInitialized.current) {
      updatePlaybackState(isPlaying);
    }
  }, [isPlaying]);

  // Update elapsed time periodically
  useEffect(() => {
    const interval = setInterval(() => {
      if (hasInitialized.current && duration > 0) {
        updateElapsedTime(player.currentTime);
      }
    }, 1000); // Update every second

    return () => clearInterval(interval);
  }, [player, duration]);

  // Handle remote control events
  useEffect(() => {
    MusicControl.on(Command.play, () => {
      player.play();
    });

    MusicControl.on(Command.pause, () => {
      player.pause();
    });

    MusicControl.on(Command.stop, () => {
      player.pause();
    });

    MusicControl.on(Command.seek, (position: number) => {
      player.currentTime = position;
    });

    MusicControl.on(Command.seekForward, () => {
      player.currentTime = Math.min(player.currentTime + 10, duration);
    });

    MusicControl.on(Command.seekBackward, () => {
      player.currentTime = Math.max(player.currentTime - 10, 0);
    });

    return () => {
      // Clean up event listeners
      MusicControl.off(Command.play);
      MusicControl.off(Command.pause);
      MusicControl.off(Command.stop);
      MusicControl.off(Command.seek);
      MusicControl.off(Command.seekForward);
      MusicControl.off(Command.seekBackward);
    };
  }, [player, duration]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      hasInitialized.current = false;
      resetMusicControl();
    };
  }, []);
}

