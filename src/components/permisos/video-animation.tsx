import { useEffect, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useEvent, useEventListener } from 'expo';
import { VideoView, useVideoPlayer } from 'expo-video';

import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const VIDEO_DE_MOSTRA =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

export function VideoAnimation() {
  const [fontAlternativa, setFontAlternativa] = useState('');
  const [temps, setTemps] = useState(0);
  const [reproduccionsFinalitzades, setReproduccionsFinalitzades] = useState(0);
  const [missatgeAnimacio, setMissatgeAnimacio] = useState('Prem el botó per iniciar l’animació.');
  const [carregantFont, setCarregantFont] = useState(false);
  const player = useVideoPlayer(VIDEO_DE_MOSTRA, (videoPlayer) => {
    videoPlayer.timeUpdateEventInterval = 0.5;
  });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { status, error } = useEvent(player, 'statusChange', { status: player.status });
  const [progres] = useState(() => new Animated.Value(0));
  const [escala] = useState(() => new Animated.Value(1));
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  useEventListener(player, 'timeUpdate', (event) => setTemps(event.currentTime));
  useEventListener(player, 'playToEnd', () => {
    setReproduccionsFinalitzades((reproduccions) => reproduccions + 1);
  });

  useEffect(() => {
    const bucle = Animated.loop(
      Animated.sequence([
        Animated.timing(escala, {
          toValue: 1.15,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(escala, {
          toValue: 1,
          duration: 450,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    );

    bucle.start();
    return () => bucle.stop();
  }, [escala]);

  async function canviarFont() {
    const font = fontAlternativa.trim();
    if (!font) {
      Alert.alert('Falta l’adreça', 'Enganxa una URL de vídeo .mp4 o un stream .m3u8.');
      return;
    }

    setCarregantFont(true);
    try {
      await player.replaceAsync(font);
    } catch (fontError) {
      Alert.alert('No s’ha pogut carregar el vídeo', getErrorMessage(fontError));
    } finally {
      setCarregantFont(false);
    }
  }

  function entrar() {
    progres.stopAnimation();
    progres.setValue(0);
    setMissatgeAnimacio('Animació en curs…');

    Animated.timing(progres, {
      toValue: 1,
      duration: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      setMissatgeAnimacio(finished ? 'Animació finalitzada.' : 'Animació interrompuda.');
    });
  }

  const translateY = progres.interpolate({
    inputRange: [0, 1],
    outputRange: [80, 0],
  });

  return (
    <View style={[styles.card, { backgroundColor: colors.backgroundElement }]}>
      <Text style={[styles.title, { color: colors.text }]}>Vídeo i animació</Text>
      <Text style={[styles.description, { color: colors.textSecondary }]}>
        Reprodueix el vídeo de mostra o carrega una altra font MP4/HLS.
      </Text>

      <VideoView
        player={player}
        nativeControls
        contentFit="contain"
        style={styles.video}
      />

      <View style={styles.videoInfo}>
        <Text style={[styles.metadata, { color: colors.textSecondary }]}>
          Estat: {status} · {isPlaying ? 'reproduint' : 'aturat'}
        </Text>
        <Text style={[styles.metadata, { color: colors.textSecondary }]}>
          Temps: {temps.toFixed(1)} s · Reproduccions acabades: {reproduccionsFinalitzades}
        </Text>
        {status === 'error' && (
          <Text style={styles.error}>Error: {error?.message ?? 'No s’ha pogut reproduir el vídeo.'}</Text>
        )}
      </View>

      <View style={styles.sourceActions}>
        <TextInput
          value={fontAlternativa}
          onChangeText={setFontAlternativa}
          placeholder="URL .mp4 o .m3u8"
          placeholderTextColor={colors.textSecondary}
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="URL del vídeo"
          style={[styles.input, { color: colors.text, borderColor: colors.backgroundSelected }]}
        />
        <ActionButton
          title={carregantFont ? 'Carregant…' : 'Canviar font'}
          color={colors.backgroundSelected}
          textColor={colors.text}
          disabled={carregantFont}
          onPress={canviarFont}
        />
      </View>

      <View style={[styles.animationPanel, { backgroundColor: colors.background }]}>
        <Animated.View
          style={[
            styles.animatedBadge,
            {
              opacity: progres,
              transform: [{ translateY }, { scale: escala }],
            },
          ]}>
          <Text style={styles.animatedBadgeText}>Animació en bucle</Text>
        </Animated.View>
        <Text style={[styles.metadata, { color: colors.textSecondary }]}>{missatgeAnimacio}</Text>
        <ActionButton
          title="Iniciar animació"
          color="#2563EB"
          textColor="#FFFFFF"
          disabled={false}
          onPress={entrar}
        />
      </View>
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
  video: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 14,
    backgroundColor: '#111827',
  },
  videoInfo: {
    gap: Spacing.one,
  },
  metadata: {
    fontSize: 13,
  },
  error: {
    color: '#DC2626',
    fontSize: 14,
  },
  sourceActions: {
    gap: Spacing.two,
  },
  input: {
    minHeight: 48,
    paddingHorizontal: Spacing.three,
    borderWidth: 1,
    borderRadius: 12,
    fontSize: 14,
  },
  animationPanel: {
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: 16,
  },
  animatedBadge: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderRadius: 16,
    backgroundColor: '#DBEAFE',
  },
  animatedBadgeText: {
    color: '#1D4ED8',
    fontSize: 16,
    fontWeight: '700',
  },
  button: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    borderRadius: 12,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
