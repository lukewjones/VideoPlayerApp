import CustomVideoPlayer from "@/components/custom-video-player";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import * as ScreenOrientation from 'expo-screen-orientation';
import { useEffect } from "react";
import { AppState, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function VideoPlayerScreen() {
    const { uri, title, poster} = useLocalSearchParams<{ uri: string, title: string, poster: string }>();
    const router = useRouter();

    useEffect(() => {
        const lockLandscape = async () => {
            await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
        }
        lockLandscape();

        const subscription = AppState.addEventListener('change', (nextAppState) => {
            if (nextAppState === 'active') {
                lockLandscape();
            }
        });

        return () => {
            subscription.remove();
            ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
        }
    }, []);

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <Stack.Screen options={{ headerShown: false }} />
            <View style={styles.fullscreenContainer}>
                <CustomVideoPlayer 
                    uri={uri} 
                    title={title} 
                    style={styles.video} 
                    poster={poster}
                />
            </View>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    fullscreenContainer: {
        flex: 1,
        backgroundColor: "black",
        justifyContent: "center",
        alignItems: "center",
      },
      video: {
        width: "100%", 
        height: "100%",
      },
    });