import { IconSymbol } from "@/components/ui/icon-symbol"
import { useMusicControl } from "@/hooks/use-music-control"
import { setAudioModeAsync } from "expo-audio"
import { useRouter } from "expo-router"
import { useVideoPlayer, VideoView } from "expo-video"
import { useEffect, useState } from "react"
import {
    Pressable,
    StyleProp,
    StyleSheet,
    View,
    ViewStyle
} from "react-native"
import { Gesture, GestureDetector } from "react-native-gesture-handler"
import Animated, {
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated"

type Props = {
  uri: string
  autoPlay?: boolean
  style?: StyleProp<ViewStyle>
  poster?: string
  loop?: boolean
  title?: string
}

export default function CustomVideoPlayer({
  uri,
  autoPlay = true,
  style,
  poster,
  loop = false,
  title,
}: Props) {
  const router = useRouter()
  const player = useVideoPlayer(uri, (player) => {
    player.loop = loop
    player.staysActiveInBackground = true
    if (autoPlay) {
      player.play()
    }
  })

  const [duration, setDuration] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [showSpeedOptions, setShowSpeedOptions] = useState(false)
//   const [isMuted, setIsMuted] = useState(false)

  const progress = useSharedValue(0)
  const barWidth = useSharedValue(0)
  const barX = useSharedValue(0)
  const menuOpacity = useSharedValue(0)

  // NEW fade logic
  const opacity = useSharedValue(0)
  const visible = useSharedValue(false)
  const timeoutRef = useSharedValue<number | null>(null)

  const showControls = () => {
    if (timeoutRef.value) clearTimeout(timeoutRef.value)
    visible.value = true
    opacity.value = withTiming(1, { duration: 300 })

    timeoutRef.value = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 300 }, () => {
        visible.value = false
      })
    }, 3500)
  }

  const toggleControls = () => {
    if (visible.value) {
      if (timeoutRef.value) clearTimeout(timeoutRef.value)
      opacity.value = withTiming(0, { duration: 300 }, () => {
        visible.value = false
      })
    } else {
      showControls()
    }
  }

  // update the duration and progress of the video
  useEffect(() => {
    const id = setInterval(() => {
      setDuration(player.duration || 0)
      if (player.playing && duration > 0) {
        progress.value = withTiming(player.currentTime / duration, { duration: 200 })
      }
      setIsPlaying(player.playing)
      setSpeed(player.playbackRate)
//       setIsMuted(player.muted)
    }, 200)
    return () => clearInterval(id)
  }, [player, duration])

  // show controls initially
  useEffect(() => {
    showControls()
  }, [])

  // Set up audio session for background playback
  useEffect(() => {
    const setupAudio = async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
        })
      } catch (error) {
        console.error("Failed to set up audio session:", error)
      }
    }
    setupAudio()
  }, [])

  // Integrate with native media controls
  useMusicControl({
    player,
    title,
    uri,
    duration,
    isPlaying,
  })

  useEffect(() => {
    if (showSpeedOptions) {
      menuOpacity.value = withTiming(1, { duration: 300 })
    } else {
      menuOpacity.value = withTiming(0, { duration: 300 })
    }
  }, [showSpeedOptions])

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))

  const menuAnimatedStyle = useAnimatedStyle(() => ({
    opacity: menuOpacity.value,
  }))

  // Scrubber gesture
  const pausePlayer = () => {
    if (player.playing) player.pause()
  }

  const seekAndPlay = (seekTime: number) => {
    if (duration > 0 && seekTime >= 0 && seekTime <= duration) {
      player.currentTime = seekTime
      player.play()
    }
  }

  const pan = Gesture.Pan()
    .onStart(() => {
      "worklet"
      runOnJS(pausePlayer)()
    })
    .onUpdate((e) => {
      "worklet"
      if (barWidth.value <= 0) return
      const relativeX = e.absoluteX - barX.value
      const newProgress = Math.min(Math.max(relativeX / barWidth.value, 0), 1)
      progress.value = newProgress
    })
    .onEnd(() => {
      "worklet"
      const seekTime = progress.value * duration
      runOnJS(seekAndPlay)(seekTime)
    })

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }))

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * barWidth.value - 6 }],
  }))

const handleSpeedChange = (speed: number) => {
    player.playbackRate = speed
}

const speedOptions = [
    { label: "0.5x", value: 0.5 },
    { label: "0.75x", value: 0.75 },
    { label: "1x", value: 1 },
    { label: "1.25x", value: 1.25 },
    { label: "1.5x", value: 1.5 },
    { label: "1.75x", value: 1.75 },
    { label: "2x", value: 2 },
]




//   const toggleMute = () => {
//     player.muted = !player.muted
//     setIsMuted(!isMuted)
//   }

  const togglePlayPause = () => {
    if (isPlaying) player.pause()
    else player.play()
  }

  return (
    <View style={[styles.container, style]}>
      <VideoView
        style={styles.video}
        player={player}
        contentFit="contain"
        nativeControls={false}
        allowsPictureInPicture
      />

      {/* Touch overlay to toggle controls */}
      <Pressable style={StyleSheet.absoluteFill} onPress={toggleControls}>
        <View style={styles.touchOverlay} />
      </Pressable>

      {/* Animated controls */}
      <Animated.View style={[styles.controls, animatedStyle]} pointerEvents="box-none">

        {/* Scrubber */}
        <View style={styles.scrubberContainer}>
            <GestureDetector gesture={pan}>
            <View
                style={styles.scrubberContainer}
                onLayout={(e) => {
                    e.currentTarget.measureInWindow((x, y, width) => {
                        barX.value = x
                        barWidth.value = width
                    })
                }}
            >
                <View style={styles.track} />
                <Animated.View style={[styles.progress, progressStyle]} />
                <Animated.View style={[styles.thumb, thumbStyle]} />
            </View>
            </GestureDetector>
        </View>

        {/* Back Button */}
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={24} color="white" />
        </Pressable>

        {/* Play/Pause Button */}
        <Pressable onPress={togglePlayPause} style={styles.playPauseButton}>
          <IconSymbol name={isPlaying ? "pause.fill" : "play.fill"} size={64} color="white" />
        </Pressable>

        {/* Speed Button */}
        <Pressable 
          onPress={() => {
            visible.value = true
            opacity.value = withTiming(1, { duration: 300 })
            setShowSpeedOptions(prev => !prev)
          }}
          style={styles.speedButton}
        >
            <IconSymbol name="speedometer" size={24} color="white" />
            <Animated.Text style={styles.speedText}>{speed}x</Animated.Text>
        </Pressable>

        {/* <Pressable onPress={toggleMute} style={styles.volumeButton}>
          <IconSymbol name={isMuted ? "speaker.fill" : "speaker.slash.fill"} size={24} color="white" />
          </Pressable> */}
      {showSpeedOptions && (
        <Animated.View style={[styles.speedMenu, menuAnimatedStyle]}>
        {speedOptions.map((option) => (
          <Pressable
            key={option.value}
            onPress={() => {
              setSpeed(option.value)
              handleSpeedChange(option.value)
              setShowSpeedOptions(false)
            }}
            style={[
              styles.speedOption,
              option.value === speed && styles.selectedSpeedOption,
            ]}
          >
            <Animated.Text
              style={[
                styles.speedOptionText,
                option.value === speed && styles.selectedSpeedOption,
              ]}
            >
              {option.label}
            </Animated.Text>
          </Pressable>
        ))}
      </Animated.View>
      )}
      </Animated.View>

      {/* Speed Options - outside controls so it doesn't fade */}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },
  video: {
    width: "100%",
    height: "100%",
    userSelect: "none" as any, // prevents text selection
  },
  controls: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  playPauseButton: {
    position: "absolute",
    top: "45%",
    left: "50%",
    transform: [{ translateX: "-50%" }],
    zIndex: 10,
  },
  volumeButton: {
    position: "absolute",
    bottom: "2%",
    left: "5%",
    zIndex: 10,
  },
  controlText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  scrubberContainer: {
    position: "absolute",
    width: "90%",
    height: 40,
    justifyContent: "center",
    right: "5%",
    bottom: 0,
  },
  track: {
    height: 4,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 2,
    bottom: 0,
  },
  progress: {
    position: "absolute",
    height: 4,
    backgroundColor: "#fff",
    borderRadius: 2,
  },
  thumb: {
    position: "absolute",
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#fff",
    top: "50%",
    marginTop: -6,
    shadowColor: "#fff",
    shadowOpacity: 0.8,
    shadowRadius: 3,
  },
  backButton: {
    position: "absolute",
    top: 40,
    left: 40,
    zIndex: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  touchOverlay: {
    flex: 1,
    backgroundColor: "transparent",
  },
  speedButton: {
    position: "absolute",
    bottom: "3%",
    right: "5%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    zIndex: 20,
  },
  speedText: {
    color: "white",
    fontSize: 16,
    marginLeft: 6,
  },
  
  speedMenu: {
    position: "absolute",
    bottom: 70, // pops up above button
    right: "5%",
    width: 120,
    backgroundColor: "rgba(30,30,30,0.9)",
    borderRadius: 8,
    paddingVertical: 6,
    zIndex: 25,
  },
  
  speedOption: {
    paddingVertical: 8,
    alignItems: "center",
  },
  
  selectedSpeedOption: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 6,
  },
  
  speedOptionText: {
    color: "white",
    fontSize: 16,
  },
  
  selectedSpeedText: {
    color: "#00aced",
    fontWeight: "600",
  },
})
