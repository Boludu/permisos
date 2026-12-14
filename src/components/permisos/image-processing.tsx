import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type ImageProcessingProps = {
  original: ImagePicker.ImagePickerAsset;
};

type ProcessedImage = {
  uri: string;
  width: number;
  height: number;
  kb: number | null;
  format: SaveFormat;
};

export function ImageProcessing({ original }: ImageProcessingProps) {
  const [resultat, setResultat] = useState<ProcessedImage | null>(null);
  const [processant, setProcessant] = useState(false);
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  async function processar(format: SaveFormat) {
    setProcessant(true);
    try {
      const context = ImageManipulator.manipulate(original.uri);
      context.resize({ width: 800 });
      const imatge = await context.renderAsync();
      const desada = await imatge.saveAsync({ format, compress: 0.6 });

      setResultat({
        uri: desada.uri,
        width: desada.width,
        height: desada.height,
        kb: await midaEnKB(desada.uri),
        format,
      });
    } catch (error) {
      Alert.alert('No s’ha pogut processar', getErrorMessage(error));
    } finally {
      setProcessant(false);
    }
  }

  async function retallarQuadrat() {
    setProcessant(true);
    try {
      const costat = Math.min(original.width, original.height);
      if (costat <= 0) {
        throw new Error('No s’han pogut llegir les dimensions de la imatge.');
      }

      const context = ImageManipulator.manipulate(original.uri);
      context.crop({
        originX: (original.width - costat) / 2,
        originY: (original.height - costat) / 2,
        width: costat,
        height: costat,
      });

      const imatge = await context.renderAsync();
      const desada = await imatge.saveAsync({ format: SaveFormat.PNG });
      setResultat({
        uri: desada.uri,
        width: desada.width,
        height: desada.height,
        kb: await midaEnKB(desada.uri),
        format: SaveFormat.PNG,
      });
    } catch (error) {
      Alert.alert('No s’ha pogut retallar', getErrorMessage(error));
    } finally {
      setProcessant(false);
    }
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.backgroundElement }]}>
      <Text style={[styles.title, { color: colors.text }]}>Processar imatge</Text>
      <Text style={[styles.description, { color: colors.textSecondary }]}>
        Converteix-la a un altre format o retalla-la en forma quadrada.
      </Text>

      <View style={styles.actions}>
        <ActionButton
          title="Convertir a JPEG"
          color="#2563EB"
          textColor="#FFFFFF"
          disabled={processant}
          onPress={() => processar(SaveFormat.JPEG)}
        />
        <ActionButton
          title="Convertir a WebP"
          color={colors.backgroundSelected}
          textColor={colors.text}
          disabled={processant}
          onPress={() => processar(SaveFormat.WEBP)}
        />
        <ActionButton
          title="Convertir a PNG"
          color={colors.backgroundSelected}
          textColor={colors.text}
          disabled={processant}
          onPress={() => processar(SaveFormat.PNG)}
        />
        <ActionButton
          title="Retallar quadrat"
          color={colors.backgroundSelected}
          textColor={colors.text}
          disabled={processant}
          onPress={retallarQuadrat}
        />
      </View>

      {processant && <ActivityIndicator style={styles.loader} color="#2563EB" />}

      {resultat && (
        <View style={styles.preview}>
          <Image
            source={{ uri: resultat.uri }}
            style={styles.image}
            accessibilityLabel="Imatge processada"
          />
          <Text style={[styles.metadata, { color: colors.textSecondary }]}>
            {resultat.width} × {resultat.height} px · {resultat.format.toUpperCase()}
            {resultat.kb === null ? ' · mida no disponible' : ` · ${resultat.kb} KB`}
          </Text>
        </View>
      )}
    </View>
  );
}

async function midaEnKB(uri: string): Promise<number | null> {
  try {
    if (Platform.OS === 'web') {
      const resposta = await fetch(uri);
      const fitxerWeb = await resposta.blob();
      return Math.round(fitxerWeb.size / 1024);
    }

    const fitxer = new File(uri);
    return fitxer.exists && fitxer.size !== null ? Math.round(fitxer.size / 1024) : null;
  } catch {
    return null;
  }
}

type ActionButtonProps = {
  title: string;
  color: string;
  textColor: string;
  disabled: boolean;
  onPress: () => void;
};

function ActionButton({ title, color, textColor, disabled, onPress }: ActionButtonProps) {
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
