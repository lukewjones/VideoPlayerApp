declare module 'react-native-music-control' {
  export enum Command {
    play = 'play',
    pause = 'pause',
    stop = 'stop',
    nextTrack = 'nextTrack',
    previousTrack = 'previousTrack',
    seekForward = 'seekForward',
    seekBackward = 'seekBackward',
    seek = 'seek',
    skipForward = 'skipForward',
    skipBackward = 'skipBackward',
  }

  interface NowPlayingInfo {
    title?: string;
    artist?: string;
    album?: string;
    duration?: number;
    elapsedTime?: number;
    artwork?: string;
    color?: number;
  }

  interface PlaybackState {
    state?: number;
    elapsedTime?: number;
    duration?: number;
    rate?: number;
  }

  interface ControlOptions {
    interval?: number;
  }

  const MusicControl: {
    STATE_PLAYING: number;
    STATE_PAUSED: number;
    STATE_STOPPED: number;
    STATE_BUFFERING: number;
    
    enableBackgroundMode(enable: boolean): void;
    enableControl(control: string, enabled: boolean, options?: ControlOptions): void;
    setNowPlaying(info: NowPlayingInfo): void;
    updatePlayback(state: PlaybackState): void;
    resetNowPlaying(): void;
    on(command: Command, callback: (value?: any) => void): void;
    off(command: Command): void;
  };

  export default MusicControl;
}

