import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';

import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function AudioPermissions() {
  const gravadora = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const estatGravadora = useAudioRecorderState(gravadora);
  const [uriGravacio, setUriGravacio] = useState<string | null>(null);
  const [permisConcedit, setPermisConcedit] = useState(false);
  const [comprovantPermis, setComprovantPermis] = useState(true);
  const reproductor = useAudioPlayer(uriGravacio);
  const estatReproductor = useAudioPlayerStatus(reproductor);
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  useEffect(() => {
    let actiu = true;

    async function demanarPermis() {
      try {
        const permis = await requestRecordingPermissionsAsync();
        if (!permis.granted) {
          if (actiu) {
            setPermisConcedit(false);
            Alert.alert('Permís denegat', 'Sense micròfon no es pot gravar.');
          }
          return;
        }

        await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
        if (actiu) setPermisConcedit(true);
      } catch (error) {
        if (actiu) Alert.alert('Error de micròfon', getErrorMessage(error));
      } finally {
        if (actiu) setComprovantPermis(false);
      }
    }

    void demanarPermis();
    return () => {
      actiu = false;
    };
  }, []);

  async function iniciar() {
    try {
      let autoritzat = permisConcedit;
      if (!autoritzat) {
        const permis = await requestRecordingPermissionsAsync();
        autoritzat = permis.granted;
        setPermisConcedit(autoritzat);
      }

      if (!autoritzat) {
        Alert.alert('Permís necessari', 'Activa el micròfon per poder gravar.');
        return;
      }

      reproductor.pause();
      setUriGravacio(null);
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await gravadora.prepareToRecordAsync();
      gravadora.record();
    } catch (error) {
      Alert.alert('No es pot gravar', getErrorMessage(error));
    }
  }

  async function aturar() {
    try {
      await gravadora.stop();
      const uri = gravadora.uri;
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
      if (uri) setUriGravacio(uri);
    } catch (error) {
      Alert.alert('No s’ha pogut aturar la gravació', getErrorMessage(error));
    }
  }

  async function reproduir() {
    if (!uriGravacio) return;

    try {
      if (estatReproductor.playing) {
        reproductor.pause();
        return;
      }

      if (
        estatReproductor.didJustFinish ||
        (estatReproductor.duration > 0 &&
          estatReproductor.currentTime >= estatReproductor.duration)
      ) {
        await reproductor.seekTo(0);
      }
      reproductor.play();
    } catch (error) {
      Alert.alert('No s’ha pogut reproduir', getErrorMessage(error));
    }
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.backgroundElement }]}>
      <Text style={[styles.title, { color: colors.text }]}>Gravar i reproduir àudio</Text>
      <Text style={[styles.description, { color: colors.textSecondary }]}>
        Enregistra una nota amb el micròfon i escolta-la aquí.
      </Text>

      <View style={styles.actions}>
        <ActionButton
          title={estatGravadora.isRecording ? 'Aturar gravació' : 'Iniciar gravació'}
          color={estatGravadora.isRecording ? '#DC2626' : '#2563EB'}
          textColor="#FFFFFF"
          disabled={comprovantPermis}
          onPress={estatGravadora.isRecording ? aturar : iniciar}
        />
        {uriGravacio && (
          <ActionButton
            title={estatReproductor.playing ? 'Pausar' : 'Reproduir gravació'}
            color={colors.backgroundSelected}
            textColor={colors.text}
            disabled={estatGravadora.isRecording || !estatReproductor.isLoaded}
            onPress={reproduir}
          />
        )}
      </View>

      {comprovantPermis && <ActivityIndicator style={styles.loader} color="#2563EB" />}

      {estatGravadora.isRecording && (
        <Text style={[styles.metadata, { color: colors.textSecondary }]}>
          Gravant · {(estatGravadora.durationMillis / 1000).toFixed(1)} s
        </Text>
      )}

      {uriGravacio && !estatGravadora.isRecording && (
        <Text style={[styles.metadata, { color: colors.textSecondary }]}>
          {estatReproductor.currentTime.toFixed(1)} / {estatReproductor.duration.toFixed(1)} s
        </Text>
      )}
    </View>
  );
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
  metadata: {
    fontSize: 13,
  },
});
