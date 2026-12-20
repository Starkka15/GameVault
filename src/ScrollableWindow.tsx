import { Focusable, GamepadButton, ScrollPanelGroup, gamepadDialogClasses, scrollPanelClasses, FooterLegendProps } from "@decky/ui";
import { FC, ReactNode, useLayoutEffect, useRef, useState } from "react";
import { cssRule } from "./staticClasses";

// Older clients have a ScrollPanel class; newer ones only keep the per-axis classes.
const scrollClassNames = (scrollPanelClasses ?? {}) as Record<string, string | undefined>;
const scrollPanel = scrollClassNames.ScrollPanel ?? scrollClassNames.ScrollY;

export interface ScrollableWindowProps extends FooterLegendProps {
    height: string;
    fadeAmount?: string;
    scrollBarWidth?: string;
    alwaysFocus?: boolean;
    noScrollDescription?: boolean;
    children?: ReactNode;

    onActivate?: (e: CustomEvent) => void;
    onCancel?: (e: CustomEvent) => void;
}

export const ScrollableWindow: FC<ScrollableWindowProps> = ({ height, fadeAmount, scrollBarWidth, alwaysFocus, noScrollDescription, children, actionDescriptionMap, ...focusableProps }) => {
    const fade = fadeAmount === undefined || fadeAmount === '' ? '10px' : fadeAmount;
    const barWidth = scrollBarWidth === undefined || scrollBarWidth === '' ? '4px' : scrollBarWidth;
    const [isOverflowing, setIsOverflowing] = useState(false);
    const scrollPanelRef = useRef<HTMLElement>();

    useLayoutEffect(() => {
        const { current } = scrollPanelRef;
        const trigger = () => {
            if (current) {
                const hasOverflow = current.scrollHeight > current.clientHeight;
                setIsOverflowing(hasOverflow);
            }
        };
        if (current) {
          trigger();
        }
    }, [children, height]);

    const panel = (
        //@ts-ignore
        <ScrollPanelGroup ref={scrollPanelRef} style={{ flex: 1, minHeight: 0 }}>
            <Focusable
                //@ts-ignore
                focusable={alwaysFocus || isOverflowing}
                key={'scrollable-window-focusable-element'}
                noFocusRing={true}
                actionDescriptionMap={Object.assign(noScrollDescription ? {} :
                    {
                        [GamepadButton.DIR_UP]: 'Scroll Up',
                        [GamepadButton.DIR_DOWN]: 'Scroll Down'
                    },
                    actionDescriptionMap ?? {}
                )}
                {...focusableProps}
            >
                {children}
            </Focusable>
        </ScrollPanelGroup>
    );

    return (
        <>
            <style>
                {`.modal-position-container .${gamepadDialogClasses.ModalPosition} {
			top: 0;
			bottom: 0;
			padding: 0;
		  }
		  ${cssRule(['.modal-position-container .', scrollPanel, '::-webkit-scrollbar'], `display: initial !important; width: ${barWidth};`)}
		  ${cssRule(['.modal-position-container .', scrollPanel, '::-webkit-scrollbar-thumb'], 'border: 0;')}
		  ${cssRule(['.modal-position-container .', scrollPanel, '.gpfocuswithin::-webkit-scrollbar-thumb'], 'background-color: currentColor;')}
          `}
            </style>
            <div
                className='modal-position-container'
                style={{
                    position: 'relative',
                    height: height,
                    WebkitMask: `linear-gradient(to right , transparent, transparent calc(100% - ${barWidth}), white calc(100% - ${barWidth})), linear-gradient(to bottom, transparent, black ${fade}, black calc(100% - ${fade}), transparent 100%)`
                }}>
                {/* Plain element with Steam's classes: the ModalPosition component that @decky/ui
                    finds on newer clients is a portal modal and renders nothing here. */}
                <div className={`${gamepadDialogClasses.ModalPosition} ${gamepadDialogClasses.WithStandardPadding} Panel`} key={'modal-position'}>
                    {panel}
                </div>
            </div>
        </>
    );
};

interface ScrollableWindowAutoProps extends Omit<ScrollableWindowProps, 'height'> {
    heightPercent?: number;
}

export const ScrollableWindowRelative: FC<ScrollableWindowAutoProps> = ({ heightPercent, ...props }) => {
    return (
        <div style={{ flex: 'auto' }}>
            <ScrollableWindow height={`${heightPercent ?? 100}%`} {...props} />
        </div>
    );
};