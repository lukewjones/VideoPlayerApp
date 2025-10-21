import { router } from 'expo-router';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

type Video = {
  id: number;
  title: string;
  uri: string;
  poster: string;
}

const videos: Video[] = [
  { id: 1, title: 'Big Buck Bunny', uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', poster: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.jpg' },
  { id: 2, title: 'Sintel', uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', poster: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.jpg' },
  { id: 3, title: 'Elephants Dream', uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', poster: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.jpg' },
  { id: 4, title: 'For Bigger Blazes', uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', poster: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.jpg' },
];

export default function Home() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
    <View>
      <Text>Videos</Text> 
      <FlatList
      data={videos}
      numColumns={2}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <Pressable
          style={styles.card}
          onPress={() =>
            router.push({
              pathname: `/video/[id]`,
              params: { id: item.id, uri: item.uri, title: item.title },
            })
          }
        >
          <Image source={{ uri: item.poster }} style={styles.poster}  />
          <Text style={styles.title}>{item.title}</Text>
        </Pressable>
      )}
    />
    </View>
    </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
  list: { padding: 10 },
  card: { flex: 1, margin: 8, borderRadius: 10, overflow: "hidden", },
  poster: { width: "100%", aspectRatio: 16 / 9, borderRadius: 10, backgroundColor: "#ccc"  },
  title: { color: "#000", textAlign: "center", marginTop: 6 },
});
