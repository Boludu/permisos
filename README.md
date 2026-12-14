# Permisos del dispositiu

Aplicació mòbil de demostració per provar permisos i funcionalitats multimèdia amb Expo i React Native. La pantalla principal agrupa quatre components independents a `src/components/permisos`.

## Tecnologies i versions

Versions declarades a `package.json` (rang amb `~`):

| Tecnologia | Versió |
| --- | --- |
| Expo SDK | `58` (`expo` `~58.1.3`) |
| React | `19.3.0` |
| React Native | `0.88.2` |
| Expo Router | `~58.1.0` |
| expo-image-picker | `~58.0.10` |
| expo-image-manipulator | `~58.0.16` |
| expo-file-system | `~58.0.18` |
| expo-audio | `~58.0.12` |
| expo-video | `~58.0.14` |
| TypeScript | `~6.0.3` |

Altres dependències directes: `@expo/ui` `~58.1.2`, `expo-constants` `~58.0.16`, `expo-device` `~58.0.5`, `expo-font` `~58.0.12`, `expo-glass-effect` `~58.0.6`, `expo-image` `~58.0.19`, `expo-linking` `~58.0.17`, `expo-splash-screen` `~58.0.15`, `expo-status-bar` `~58.0.6`, `expo-symbols` `~58.0.5`, `expo-system-ui` `~58.0.7`, `expo-web-browser` `~58.1.0`, `react-dom` `19.3.0`, `react-native-gesture-handler` `~3.3.0`, `react-native-reanimated` `4.7.1`, `react-native-safe-area-context` `~5.11.1`, `react-native-screens` `~4.31.0`, `react-native-web` `~0.21.4` i `react-native-worklets` `0.13.0`. Eines de desenvolupament: `eslint` `^9.0.0` i `eslint-config-expo` `~58.0.4`.

## Requisits i execució

- Node.js compatible amb Expo SDK 58.
- npm i un emulador Android/iOS o un dispositiu amb Expo Go compatible. Per provar mòduls natius, es pot necessitar un development build.

```bash
npm install
npx expo start
```

Després d'iniciar el servidor, escaneja el codi QR amb Expo Go o prem `a` per obrir Android. Per iniciar directament:

```bash
npx expo start --android
npx expo start --ios
npx expo start --web
```

El simulador iOS requereix macOS i Xcode. A Windows, prova l'app iOS en un iPhone amb Expo Go connectat al mateix servidor de desenvolupament.

La navegació utilitza Expo Router; la ruta inicial és `src/app/index.tsx`. Per comprovar el codi:

```bash
npx expo lint
npx tsc --noEmit
```

## Components i permisos

| Component | Funcionalitat | Permís i justificació |
| --- | --- | --- |
| `image-permissions.tsx` | Seleccionar una imatge de la fototeca o fer una foto; mostra la imatge i les seves dimensions. | Fototeca: permet a l'usuari escollir una imatge. Càmera: necessària per capturar una foto. Es demanen en l'acció corresponent; si es deneguen, l'acció s'atura. |
| `image-processing.tsx` | Redimensionar i convertir la imatge seleccionada a JPEG, WebP o PNG, o retallar-la en quadrat; mostra dimensions i mida aproximada. | No demana un permís addicional: processa la imatge seleccionada pel component anterior. |
| `audio-permissions.tsx` | Gravar una nota d'àudio, aturar-la i reproduir-la. | Micròfon: imprescindible per capturar àudio. La gravació no s'inicia si el permís no s'ha concedit. |
| `video-animation.tsx` | Reproduir una font MP4/HLS, mostrar estat i temps, i executar una animació. | No sol·licita permís de dispositiu. La font remota necessita connexió a Internet; l'animació no requereix permisos. |

Les descripcions dels permisos de fototeca, càmera i micròfon es configuren a `app.json`. L'accés al contingut de la fototeca pot mostrar un selector limitat segons les opcions del sistema operatiu.

## Proves

La taula registra l'estat conegut de les proves. «Pendent» vol dir que encara no s'ha comprovat en aquell entorn; no implica que la prova hagi passat.

| Cas | Emulador/simulador | Dispositiu físic | Resultat conegut |
| --- | --- | --- | --- |
| Obrir fototeca, seleccionar una imatge i mostrar-ne les dades | Pendent | Pendent | Pendent de provar |
| Denegar el permís de fototeca | Pendent | Pendent | Pendent de provar |
| Fer una foto i denegar el permís de càmera | Pendent | Pendent | Pendent de provar |
| Convertir a JPEG, WebP i PNG; retallar en quadrat | Pendent | Pendent | Pendent de provar |
| Concedir/denegar micròfon; gravar, aturar i reproduir àudio | Pendent | Pendent | Pendent de provar |
| Reproduir vídeo remot i introduir una altra URL | Pendent | iPhone: provat per l'usuari | Fallida reportada: `Failed to load the player item` / manca de permís per accedir al recurs; amb una altra URL apareix `Operation Stopped`. No s'ha verificat en emulador. |
| Executar l'animació i comprovar que s'atura en desmuntar el component | Pendent | Pendent | Pendent de provar |

## Limitacions conegudes

- La reproducció de vídeo depèn que la URL sigui accessible, que el format/còdec sigui compatible amb el dispositiu i que hi hagi xarxa. A l'iPhone s'ha reportat una fallada amb la URL de mostra i també amb una URL alternativa; cal provar una font local i investigar l'accés de xarxa abans de considerar aquesta funció validada.
- Les proves amb càmera i micròfon necessiten dispositiu o emulador amb suport corresponent. El simulador iOS pot no oferir les mateixes capacitats que un iPhone.
- La mida del fitxer processat pot no estar disponible en tots els entorns; en aquest cas la interfície ho indica.
- La mida de conversió manté l'amplada màxima a 800 px i la compressió sol·licitada és 0,6; el resultat depèn del format i la imatge d'origen.
- La taula de proves és parcial: els casos pendents s'han de validar abans d'una entrega final.

## Fonts i llicències dels recursos

- **Big Buck Bunny**, utilitzat com a URL de mostra remota: pel·lícula de Blender Foundation / www.bigbuckbunny.org, llicència [Creative Commons Attribution 3.0 (CC BY 3.0)](https://creativecommons.org/licenses/by/3.0/). Crèdit: © 2008 Blender Foundation / www.bigbuckbunny.org. [Informació oficial de la llicència](https://peach.blender.org/about/). La URL de streaming emprada és l'exemple de la [documentació d'Expo Video per SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/video/); Expo n'és la font de l'exemple, no el titular de la pel·lícula.
- **Fotografies de l'usuari**: no s'inclouen al repositori; la persona que prova l'app selecciona o captura les seves pròpies imatges.
- **Icones i imatges restants a `assets/`**: inclouen recursos del projecte inicial d'Expo. Abans de redistribuir-los fora d'aquest projecte, cal comprovar-ne els crèdits i les llicències a la [plantilla oficial create-expo-app](https://github.com/expo/expo/tree/main/templates).
- **Dependències**: són paquets de tercers amb llicències pròpies. Consulteu els fitxers `LICENSE` de cada paquet o el registre npm abans de redistribuir una aplicació compilada.

## Documentació tècnica

- [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/)
- [Expo Router](https://docs.expo.dev/versions/v58.0.0/sdk/router/)
- [ImagePicker](https://docs.expo.dev/versions/v58.0.0/sdk/imagepicker/)
- [ImageManipulator](https://docs.expo.dev/versions/v58.0.0/sdk/imagemanipulator/)
- [Expo Audio](https://docs.expo.dev/versions/v58.0.0/sdk/audio/)
- [Expo Video](https://docs.expo.dev/versions/v58.0.0/sdk/video/)
