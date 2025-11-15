import { useEffect } from 'react';
import { View, Text } from 'react-native';
import { initDB } from '@/db';

export default function App() {
  useEffect(() => {
    initDB();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Movie Watchlist</Text>
    </View>
  );
}
