# Native Media Controls Setup

This document explains the implementation of native media controls for background audio/video playback in your VideoPlayerApp.

## What Was Implemented

Your app now integrates with the native media player controls on iOS and Android. This means:

- **Lock Screen Controls**: Play/pause buttons appear on the lock screen
- **Control Center (iOS)**: Media controls in the Control Center
- **Notification Controls (Android)**: Media controls in the notification shade
- **Now Playing Info**: Video title and artist name display on the lock screen

## How It Works

### Architecture

1. **MusicControl Service** (`services/trackPlayerService.ts`)
   - Sets up the native media controls
   - Updates the "Now Playing" information
   - Syncs playback state with the system

2. **useMusicControl Hook** (`hooks/use-music-control.ts`)
   - Connects the expo-video player with the native media controls
   - Handles remote control events (play, pause, seek)
   - Updates elapsed time every second

3. **Integration**
   - The hook is called in `CustomVideoPlayer` component
   - Music controls are initialized in the root `_layout.tsx`

### Key Features

- ✅ Play/Pause from lock screen and notification shade
- ✅ Displays video title on lock screen
- ✅ Shows elapsed time and duration
- ✅ Seek support (iOS)
- ✅ Background audio playback

## Testing Instructions

### iOS Testing

1. **Build and run the app**:
   ```bash
   npx expo run:ios
   ```

2. **Test the controls**:
   - Open a video in the app
   - Lock your device (press the power button)
   - You should see the video title and play/pause controls on the lock screen
   - Try pausing/playing from the lock screen
   - Swipe down from the top-right to open Control Center and verify controls appear there too

3. **Test background playback**:
   - Start playing a video
   - Switch to another app or go to the home screen
   - The audio should continue playing
   - The controls should remain accessible from Control Center and lock screen

### Android Testing

1. **Build and run the app**:
   ```bash
   npx expo run:android
   ```

2. **Test the controls**:
   - Open a video in the app
   - Lock your device
   - You should see a notification with play/pause controls
   - The lock screen should also display the controls
   - Try pausing/playing from the notification

3. **Test background playback**:
   - Start playing a video
   - Switch to another app or go to the home screen
   - The audio should continue playing
   - A persistent notification with controls should appear

## Configuration

### iOS (app.json)
```json
"ios": {
  "infoPlist": {
    "UIBackgroundModes": [
      "audio",
      "video",
      "background",
      "picture-in-picture"
    ]
  }
}
```

### Android (app.json)
```json
"android": {
  "permissions": [
    "WAKE_LOCK",
    "FOREGROUND_SERVICE"
  ]
}
```

## Customization

### Change the Artist Name
Edit `services/trackPlayerService.ts`:
```typescript
export function updateNowPlaying(
  title: string,
  artist: string = 'Your Custom Name',  // Change this
  duration: number = 0,
  elapsedTime: number = 0
)
```

### Add Artwork/Poster Image
Uncomment the artwork line in `services/trackPlayerService.ts`:
```typescript
MusicControl.setNowPlaying({
  title: title || 'Video',
  artist: artist,
  duration: duration,
  elapsedTime: elapsedTime,
  color: 0x000000,
  artwork: poster, // Add your poster URL here
});
```

Then update the hook to pass the poster parameter.

### Enable Next/Previous Track Controls
If you have multiple videos, you can enable these controls in `services/trackPlayerService.ts`:
```typescript
MusicControl.enableControl('nextTrack', true);
MusicControl.enableControl('previousTrack', true);
```

Then add event handlers in the hook to handle these actions.

## Troubleshooting

### iOS: Controls Not Showing Up
- Make sure you've run `pod install` in the `ios` directory
- Ensure `UIBackgroundModes` includes `audio` in your `app.json`
- Rebuild the app completely: `npx expo run:ios --clear`

### Android: No Notification Appearing
- Check that permissions are properly set in `app.json`
- Verify that background audio is working first
- Rebuild: `npx expo run:android --clear`

### Remote Controls Not Working
- Check the console for any error messages from MusicControl
- Ensure the video player is actually playing (not paused)
- Try restarting the app

### Audio Stops When App Goes to Background
- Verify `expo-audio` is properly configured with `playsInSilentMode: true`
- Check that `staysActiveInBackground` is set on the video player
- Ensure iOS background modes are properly configured

## Files Modified/Created

- ✅ `services/trackPlayerService.ts` - Music control service
- ✅ `hooks/use-music-control.ts` - React hook for integration
- ✅ `app/_layout.tsx` - Initialize music controls on app start
- ✅ `components/custom-video-player.tsx` - Integrated the hook
- ✅ `app.json` - Background modes and permissions configured
- ✅ `package.json` - Added `react-native-music-control` dependency

## Dependencies Added

- `react-native-music-control` v1.4.1

This library provides a unified API for both iOS (MPNowPlayingInfoCenter) and Android (MediaSession) native media controls.

## Next Steps

1. Test on a physical iOS device
2. Test on a physical Android device
3. Customize the artwork/poster image if needed
4. Add additional controls (next/previous) if you have playlists

## Support

If you encounter any issues:
1. Check the console for error messages
2. Verify all native dependencies are properly linked
3. Try a clean rebuild: `npx expo prebuild --clean && npx expo run:ios`

