import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

// Mantém a imagem pequena e portátil, sem depender do cache de um aparelho.
export async function preparePhoto(uri: string): Promise<string> {
  for (const width of [1000, 700, 450]) {
    const result = await manipulateAsync(uri, [{ resize: { width } }], {
      compress: 0.6, format: SaveFormat.JPEG, base64: true,
    });
    if (result.base64 && result.base64.length <= 700000) {
      return `data:image/jpeg;base64,${result.base64}`;
    }
  }
  throw new Error('Esta foto é muito grande. Escolha outra imagem.');
}
