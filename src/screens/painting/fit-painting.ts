import { useWindowDimensions, type ViewStyle } from 'react-native';

import { readableWidth } from '@/theme';

// A painting's own page in a wide window (iPad): narrow enough that the whole
// painting takes at most 70% of the window's height, so it shows without
// scrolling, title underneath. Phones are narrower than readableWidth: full
// width, as always. aspectRatio is width / height.
export function useFitPainting(aspectRatio: number): ViewStyle | undefined {
  const { width, height } = useWindowDimensions();
  if (width <= readableWidth) return undefined;
  return {
    width: '100%',
    maxWidth: Math.round(height * 0.7 * aspectRatio),
    alignSelf: 'center',
  };
}
