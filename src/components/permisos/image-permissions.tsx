import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type ImagePermissionsProps = {
  onImageSelected: (imatge: ImagePicker.ImagePickerAsset) => void;
};

export function ImagePermissions({ onImageSelected }: ImagePermissionsProps) {
  const [imatge, setImatge] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [carregant, setCarregant] = useState(false);
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  async function triarDeGaleria() {
    setCarregant(true);
    try {
      const permis = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permis.granted) {
        Alert.alert('Permís denegat', 'Sense accés a la galeria.');
        return;
      }

      const resultat = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
      });
      if (!resultat.canceled && resultat.assets[0]) {
        setImatge(resultat.assets[0]);
        onImageSelected(resultat.assets[0]);
      }
    } catch (error) {
      Alert.alert('Error de galeria', getErrorMessage(error));
    } finally {
      setCarregant(false);
    }
  }

  async function ferFoto() {
    setCarregant(true);
    try {
      const permis = await ImagePicker.requestCameraPermissionsAsync();
      if (!permis.granted) {
        Alert.alert('Permís denegat', 'Activa la càmera per fer una foto.');
        return;
      }

      const resultat = await ImagePicker.launchCameraAsync({ quality: 0.8 });
      if (!resultat.canceled && resultat.assets[0]) {
        setImatge(resultat.assets[0]);
        onImageSelected(resultat.assets[0]);
      }
    } catch (error) {
      Alert.alert('Error de càmera', getErrorMessage(error));
    } finally {
      setCarregant(false);
    }
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.backgroundElement }]}>
      <Text style={[styles.title, { color: colors.text }]}>Imatges</Text>
      <Text style={[styles.description, { color: colors.textSecondary }]}>
        Tria una imatge de la galeria o fes-ne una amb la càmera.
      </Text>

      <View style={styles.actions}>
        <ActionButton
          title="Obrir galeria"
          disabled={carregant}
          color={colors.backgroundSelected}
          textColor={colors.text}
          onPress={triarDeGaleria}
        />
        <ActionButton
          title="Fer una foto"
          disabled={carregant}
          color="#2563EB"
          textColor="#FFFFFF"
          onPress={ferFoto}
        />
      </View>

      {carregant && <ActivityIndicator style={styles.loader} color="#2563EB" />}

      {imatge && (
        <View style={styles.preview}>
          <Image
            source={{ uri: imatge.uri }}
            style={styles.image}
            accessibilityLabel="Imatge seleccionada"
          />
          <Text style={[styles.metadata, { color: colors.textSecondary }]}>
            {imatge.width} × {imatge.height} px · {imatge.mimeType ?? 'tipus desconegut'}
          </Text>
        </View>
      )}
    </View>
  );
}

type ActionButtonProps = {
  title: string;
  disabled: boolean;
  color: string;
  textColor: string;
  onPress: () => void;
};

function ActionButton({ title, disabled, color, textColor, onPress }: ActionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: color, opacity: disabled ? 0.55 : pressed ? 0.75 : 1 },
      ]}>
      <Text style={[styles.buttonText, { color: textColor }]}>{title}</Text>
    </Pressable>
  );
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'S’ha produït un error inesperat.';
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    padding: Spacing.four,
    borderRadius: 20,
    gap: Spacing.three,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  button: {
    minHeight: 48,
    flexGrow: 1,
    flexBasis: 140,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    borderRadius: 12,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  loader: {
    marginTop: Spacing.one,
  },
  preview: {
    gap: Spacing.two,
  },
  image: {
    width: '100%',
    height: 260,
    borderRadius: 14,
    backgroundColor: '#D1D5DB',
  },
  metadata: {
    fontSize: 13,
  },
});
