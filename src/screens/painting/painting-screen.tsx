import { Link, router, Stack, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from 'react-native';

import { BlockedNotice } from '@/components/blocked-notice';
import { Button } from '@/components/button';
import { HeartButton } from '@/components/heart-button';
import { PaperBackground } from '@/components/paper-background';
import { ReportBlockMenu } from '@/components/report-block-menu';
import { Text } from '@/components/text';
import { useBlockedIds } from '@/data/blocks';
import { aspectRatios, usePainting } from '@/data/paintings';
import { artistHandle } from '@/lib/artist-url';
import { formatDate } from '@/lib/dates';
import { env } from '@/lib/env';
import { CommentList } from '@/screens/painting/comment-list';
import { DeletePaintingButton } from '@/screens/painting/delete-painting-button';
import { useFitPainting } from '@/screens/painting/fit-painting';
import { TagLinks } from '@/screens/painting/tag-links';
import { ZoomableImage } from '@/components/zoomable-image';
import { colors, fonts, readableColumn, spacing, touchTarget } from '@/theme';

export function PaintingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const painting = usePainting(id);
  const blocked = useBlockedIds();
  const artist = painting.data?.artistId
    ? { id: painting.data.artistId, name: painting.data.authorName }
    : null;
  const fit = useFitPainting(painting.data ? aspectRatios[painting.data.aspect] : 1);

  const share = () => {
    const url = `${env.siteUrl}/painting/${id}`;
    // iOS shares a url as a link; Android only takes text.
    Share.share(Platform.OS === 'ios' ? { url } : { message: url });
  };

  return (
    <PaperBackground>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View style={styles.headerButtons}>
              <Pressable
                onPress={share}
                accessibilityRole="button"
                accessibilityLabel="share"
                hitSlop={8}
                style={styles.headerButton}
              >
                <SymbolView
                  name={{ ios: 'square.and.arrow.up', android: 'share' }}
                  tintColor={colors.foreground}
                  size={22}
                />
              </Pressable>
              {painting.data && (
                <ReportBlockMenu
                  label={`More options for ${painting.data.title}`}
                  report={{ paintingId: id, title: painting.data.title }}
                  artist={artist}
                />
              )}
            </View>
          ),
        }}
      />

      {painting.data && artist && blocked.has(artist.id) ? (
        <BlockedNotice artist={artist} />
      ) : painting.data ? (
        <ScrollView
          contentContainerStyle={[styles.content, readableColumn]}
          showsVerticalScrollIndicator={false}
          // Room for the keyboard under the comment box (iOS; Android resizes).
          automaticallyAdjustKeyboardInsets
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        >
          <View style={fit}>
            <ZoomableImage
              uri={painting.data.imageUrl}
              initialAspectRatio={aspectRatios[painting.data.aspect]}
              label={painting.data.title}
            />
          </View>
          <View style={styles.details}>
            <View style={styles.titleBlock}>
              <Text variant="title" accessibilityRole="header">
                {painting.data.title}
              </Text>
              {painting.data.artistId ? (
                <Link
                  href={{
                    pathname: '/artist/[name]',
                    params: {
                      name: artistHandle({
                        id: painting.data.artistId,
                        displayName: painting.data.authorName,
                      }),
                    },
                  }}
                  asChild
                >
                  <Pressable
                    accessibilityRole="link"
                    accessibilityLabel={`by ${painting.data.authorName}`}
                    style={({ pressed }) => [styles.artistLink, pressed && styles.pressed]}
                  >
                    <Text variant="subhead">
                      By{' '}
                      <Text variant="subhead" tone="primary" style={styles.artistName}>
                        {painting.data.authorName}
                      </Text>
                    </Text>
                  </Pressable>
                </Link>
              ) : (
                <Text variant="subhead">
                  By{' '}
                  <Text variant="subhead" tone="default">
                    {painting.data.authorName}
                  </Text>
                  {' · guest'}
                </Text>
              )}
              <Text variant="caption">{formatDate(painting.data.createdAt)}</Text>
            </View>

            <HeartButton painting={painting.data} />

            {painting.data.description ? <Text>{painting.data.description}</Text> : null}

            {painting.data.tags.length > 0 && <TagLinks tags={painting.data.tags} />}

            <CommentList paintingId={id} paintingTitle={painting.data.title} />
            <DeletePaintingButton painting={painting.data} />
          </View>
        </ScrollView>
      ) : painting.isPending ? (
        <View style={styles.state}>
          <ActivityIndicator color={colors.mutedForeground} accessibilityLabel="loading painting" />
        </View>
      ) : painting.isError ? (
        <View style={styles.state}>
          <Text variant="headline">Couldn&apos;t load this painting</Text>
          <Text variant="subhead">The server may be busy. Check your connection and try again.</Text>
          <Button title="Try again" onPress={() => painting.refetch()} />
        </View>
      ) : (
        <View style={styles.state}>
          <Text variant="prompt" tone="muted">
            This painting isn&apos;t here anymore
          </Text>
          <Button title="Back" onPress={() => router.back()} />
        </View>
      )}
    </PaperBackground>
  );
}

const styles = StyleSheet.create({
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    minWidth: touchTarget,
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingBottom: spacing.xxl,
  },
  details: {
    gap: spacing.md,
    padding: spacing.md,
  },
  titleBlock: {
    gap: spacing.xs,
  },
  artistLink: {
    alignSelf: 'flex-start',
    minHeight: touchTarget,
    justifyContent: 'center',
  },
  artistName: {
    fontFamily: fonts.semibold,
  },
  pressed: {
    opacity: 0.6,
  },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
  },
});
