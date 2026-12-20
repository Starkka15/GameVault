import * as deckyUi from "@decky/ui";
import { findClassModule } from "@decky/ui";

type SteamSpinnerClasses = Record<
    'BackgroundAnimation'
    | 'Black'
    | 'Container'
    | 'ContainerBackground'
    | 'ExtraSpace'
    | 'ItemFocusAnim-darkGrey'
    | 'ItemFocusAnim-darkerGrey'
    | 'ItemFocusAnim-darkerGrey-nocolor'
    | 'ItemFocusAnim-green'
    | 'ItemFocusAnim-grey'
    | 'ItemFocusAnim-translucent-white-10'
    | 'ItemFocusAnim-translucent-white-20'
    | 'ItemFocusAnimBorder - darkGrey'
    | 'LoadingStatus'
    | 'Medium'
    | 'Small'
    | 'Spacer'
    | 'SpinnerLoaderContainer'
    | 'focusAnimation'
    | 'hoverAnimation',
    string
>;

type FooterClasses = Record<
    'duration-app-launch'
    | 'BasicFooter'
    | 'FooterLegend'
    | 'WithKeyboard'
    | 'QuickAccessFooter'
    | 'Opaque'
    | 'Relative'
    | 'Spacer'
    | 'PillShapedIcon'
    | 'BackgroundAnimation'
    | 'ItemFocusAnim-darkerGrey-nocolor'
    | 'ItemFocusAnim-darkerGrey'
    | 'ItemFocusAnim-darkGrey'
    | 'ItemFocusAnim-grey'
    | 'ItemFocusAnim-translucent-white-10'
    | 'ItemFocusAnim-translucent-white-20'
    | 'ItemFocusAnimBorder-darkGrey'
    | 'ItemFocusAnim-green'
    | 'focusAnimation'
    | 'hoverAnimation',
    string
>;

type BasicAppDetailsClasses = Record<
    'ActionButtonAndStatusPanel'
    | 'ActionRow'
    | 'AppActionButton'
    | 'AppButtons'
    | 'AppDetailSectionList'
    | 'AppDetailsContainer'
    | 'AppDetailsContent'
    | 'AppDetailsRoot'
    | 'CollectionsHeader'
    | 'DeckVerifiedFeedbackButton'
    | 'DeckVerifiedFeedbackConfirmation'
    | 'DeckVerifiedFeedbackConfirmationContainer'
    | 'DeckVerifiedFeedbackContainer'
    | 'DeckVerifiedFeedbackQuestion'
    | 'GameInfoCollections'
    | 'GameInfoContainer'
    | 'GameInfoQuickLinks'
    | 'Header'
    | 'InvertFocusedIcon'
    | 'PlaySection'
    | 'duration-app-launch'
    | 'headerPadding',
    string
>;

type AppActionButtonClasses = Record<
    'BackgroundAnimation'
    | 'BreakNarrow'
    | 'BreakShort'
    | 'BreakTall'
    | 'BreakUltraWide'
    | 'BreakWide'
    | 'ButtonChild'
    | 'ButtonText'
    | 'ButtonThrobberPadding'
    | 'Disabled'
    | 'ForceShutdownButton'
    | 'GamepadUIBreakNarrow'
    | 'GamepadUIBreakShort'
    | 'GamepadUIBreakWide'
    | 'Green'
    | 'ItemFocusAnim-darkGrey'
    | 'ItemFocusAnim-darkerGrey'
    | 'ItemFocusAnim-darkerGrey-nocolor'
    | 'ItemFocusAnim-green'
    | 'ItemFocusAnim-grey'
    | 'ItemFocusAnim-translucent-white-10'
    | 'ItemFocusAnim-translucent-white-20'
    | 'ItemFocusAnimBorder-darkGrey'
    | 'LongButton'
    | 'NoAction'
    | 'PlayButton'
    | 'PlayButtonContainer'
    | 'RightBreakNarrow'
    | 'RightBreakUltraNarrow'
    | 'RightBreakUltraWide'
    | 'RightBreakWide'
    | 'ShowStreaming'
    | 'ShowingStreaming'
    | 'ShutdownAppButton'
    | 'StreamingCallout'
    | 'StreamingCalloutMessage'
    | 'StreamingCalloutMessageContainer'
    | 'StreamingContextMenuItem'
    | 'StreamingSelector'
    | 'Throbber'
    | 'ThrobberContainer'
    | 'WaitingForForceShutdown'
    | 'WaitingForShutdownSpinner'
    | 'duration-app-launch'
    | 'focusAnimation'
    | 'hoverAnimation'
    | 'rotate',
    string
>;

type LibraryAssetImageClasses = Record<
    'Container'
    | 'GreyBackground'
    | 'Hidden'
    | 'Image'
    | 'LandscapeImage'
    | 'LongTitles'
    | 'NoTransitions'
    | 'PortraitImage'
    | 'Short'
    | 'Title'
    | 'Visibility'
    | 'Visible'
    | 'duration-app-launch',
    string
>;

type GamepadLibraryClasses = Record<
    'AppGridFilterHeader'
    | 'AppGridFilterHeaderAsButton'
    | 'AppGridFilterText'
    | 'BackgroundAnimation'
    | 'BreakNarrow'
    | 'BreakShort'
    | 'BreakTall'
    | 'BreakUltraWide'
    | 'BreakWide'
    | 'CollectionContents'
    | 'CollectionHeader'
    | 'ComingSoon'
    | 'GamepadLibrary'
    | 'GamepadUIBreakNarrow'
    | 'GamepadUIBreakShort'
    | 'GamepadUIBreakWide'
    | 'ItemFocusAnim-darkGrey'
    | 'ItemFocusAnim-darkerGrey'
    | 'ItemFocusAnim-darkerGrey-nocolor'
    | 'ItemFocusAnim-green'
    | 'ItemFocusAnim-grey'
    | 'ItemFocusAnim-translucent-white-10'
    | 'ItemFocusAnim-translucent-white-20'
    | 'ItemFocusAnimBorder-darkGrey'
    | 'RightBreakNarrow'
    | 'RightBreakUltraNarrow'
    | 'RightBreakUltraWide'
    | 'RightBreakWide'
    | 'duration-app-launch'
    | 'focusAnimation'
    | 'hoverAnimation',
    string
>;

type FocusRingClasses = Record<
    'DebugFocusRing'
    | 'FocusRing'
    | 'FocusRingOnHiddenItem'
    | 'FocusRingRoot'
    | 'blinker'
    | 'fadeOutline'
    | 'flash'
    | 'growOutline',
    string
>;

// Steam clients from late 2026 on no longer expose their CSS modules at runtime, so
// looking them up with findClassModule finds nothing. Decky 4 (@decky/ui 5) ships the
// class names itself; use those when the loader has them and fall back to the lookup
// on older loaders. A missing module becomes {} so a render never throws on it.
const loaderClasses = deckyUi as unknown as Record<string, Record<string, string> | undefined>;

function classes<T>(exportName: string, filter: (m: any) => boolean): T {
    let found: Record<string, string> | undefined = loaderClasses[exportName];
    if (!found) {
        try {
            found = findClassModule(filter) as Record<string, string> | undefined;
        } catch {
            found = undefined;
        }
    }
    return (found ?? {}) as T;
}

export const steamSpinnerClasses = classes<SteamSpinnerClasses>('steamSpinnerClasses', m => !!m['SpinnerLoaderContainer']);
export const footerClasses = classes<FooterClasses>('footerClasses', m => !!m['QuickAccessFooter']);
export const basicAppDetailsClasses = classes<BasicAppDetailsClasses>('basicAppDetailsSectionStylerClasses', m => !!m['AppDetailSectionList']);
export const appActionButtonClasses = classes<AppActionButtonClasses>('appActionButtonClasses', m => !!m['PlayButtonContainer']);
export const libraryAssetImageClasses = classes<LibraryAssetImageClasses>('libraryAssetImageClasses', m => !!m['LongTitles'] && !!m['GreyBackground']);
export const gamepadLibraryClasses = classes<GamepadLibraryClasses>('gamepadLibraryClasses', m => !!m['GamepadLibrary']);
export const focusRingClasses = classes<FocusRingClasses>('focusRingClasses', m => !!m['FocusRingRoot']);

/**
 * Builds a CSS rule from class names, or nothing when one of them does not exist on
 * this client, so a renamed class drops one rule instead of writing ".undefined".
 */
export function cssRule(selector: (string | undefined)[], body: string): string {
    return selector.some(part => !part) ? '' : `${selector.join('')} { ${body} }`;
}
