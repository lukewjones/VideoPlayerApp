import { updateElapsedTime, updateNowPlaying, updatePlaybackState } from '@/services/trackPlayerService';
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
  const lastIsPlaying = useRef(isPlaying);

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
      updatePlaybackState(isPlaying, player.currentTime, duration);
      lastIsPlaying.current = isPlaying;
      
      // Re-enable seek control whenever playback state changes
      MusicControl.enableControl('seek', true);
      
      if (!isPlaying) {
        console.log('[MusicControl] Paused - keeping controls active with STATE_PLAYING + rate 0.0');
      }
    }
  }, [isPlaying, player, duration]);

  // Update elapsed time periodically (even when paused to keep controls alive)
  useEffect(() => {
    const interval = setInterval(() => {
      if (hasInitialized.current && duration > 0) {
        updateElapsedTime(player.currentTime, isPlaying, duration);
        
        // Keep ALL controls active by periodically re-enabling them
        MusicControl.enableControl('play', true);
        MusicControl.enableControl('pause', true);
        MusicControl.enableControl('seek', true); // Critical for scrubber
        MusicControl.enableControl('seekForward', true, { interval: 15 });
        MusicControl.enableControl('seekBackward', true, { interval: 15 });
      }
    }, 500); // Update twice per second for smoother scrubber

    return () => clearInterval(interval);
  }, [player, duration, isPlaying]);

  // Handle remote control events
  useEffect(() => {
    MusicControl.on(Command.play, () => {
      console.log('[MusicControl] Play command received');
      player.play();
    });

    MusicControl.on(Command.pause, () => {
      console.log('[MusicControl] Pause command received');
      player.pause();
    });

    MusicControl.on(Command.stop, () => {
      console.log('[MusicControl] Stop command received');
      player.pause();
    });

    MusicControl.on(Command.seek, (position: number) => {
      console.log('[MusicControl] Seek command received:', position);
      player.currentTime = position;
    });

    MusicControl.on(Command.seekForward, () => {
      console.log('[MusicControl] Seek forward 15s');
      player.currentTime = Math.min(player.currentTime + 15, duration);
    });

    MusicControl.on(Command.seekBackward, () => {
      console.log('[MusicControl] Seek backward 15s');
      player.currentTime = Math.max(player.currentTime - 15, 0);
    });

    MusicControl.on(Command.skipForward, () => {
      console.log('[MusicControl] Skip forward 15s');
      player.currentTime = Math.min(player.currentTime + 15, duration);
    });

    MusicControl.on(Command.skipBackward, () => {
      console.log('[MusicControl] Skip backward 15s');
      player.currentTime = Math.max(player.currentTime - 15, 0);
    });

    return () => {
      // Clean up event listeners
      MusicControl.off(Command.play);
      MusicControl.off(Command.pause);
      MusicControl.off(Command.stop);
      MusicControl.off(Command.seek);
      MusicControl.off(Command.seekForward);
      MusicControl.off(Command.seekBackward);
      MusicControl.off(Command.skipForward);
      MusicControl.off(Command.skipBackward);
    };
  }, [player, duration]);

  // Cleanup only when truly unmounting (component destroyed, not just backgrounded)
  useEffect(() => {
    return () => {
      hasInitialized.current = false;
      // Don't reset immediately - let background playback continue
      console.log('[MusicControl] Component unmounting, keeping controls for background playback');
    };
  }, []);
}

