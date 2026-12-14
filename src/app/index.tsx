import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';

import { ImagePermissions } from '@/components/permisos/image-permissions';
import { ImageProcessing } from '@/components/permisos/image-processing';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

export default function HomeScreen() {
  const [original, setOriginal] = useState<ImagePicker.ImagePickerAsset | null>(null);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <ThemedText type="subtitle" style={styles.heading}>
            Permisos d’imatge
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.description}>
            Selecciona una foto de la galeria o fes-ne una amb la càmera.
          </ThemedText>
          <ImagePermissions onImageSelected={setOriginal} />
          {original && <ImageProcessing key={original.uri} original={original} />}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    padding: Spacing.four,
    gap: Spacing.three,
  },
  heading: {
    alignSelf: 'flex-start',
    fontSize: 30,
    lineHeight: 38,
  },
  description: {
    alignSelf: 'flex-start',
    marginBottom: Spacing.two,
  },
});
