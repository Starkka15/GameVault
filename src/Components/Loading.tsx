import { SteamSpinner, quickAccessMenuClasses } from "@decky/ui";
import { FC } from "react";
import { cssRule, steamSpinnerClasses } from '../staticClasses';

const spinnerContainer = 'spinner-container';

export const Loading: FC = () => {
    return (
        <>
            <style>{`
                ${cssRule(['.', spinnerContainer, ' .', steamSpinnerClasses.ContainerBackground], 'background: unset;')}
                ${cssRule(['.', quickAccessMenuClasses?.TabGroupPanel, ' .', spinnerContainer],
                    'position: absolute; width: -webkit-fill-available; height: -webkit-fill-available; padding-bottom: 16px;')}
                ${cssRule(['.', quickAccessMenuClasses?.TabGroupPanel, ' .', spinnerContainer, ' .', steamSpinnerClasses.Medium],
                    'width: 110px; height: 110px;')}
                .spinner-container {
                    width: 100%;
                    height: 100%;
                }
                ${cssRule(['.', spinnerContainer, ' .', steamSpinnerClasses.LoadingStatus], 'display: none;')}
            `}</style>
            <div className={spinnerContainer} >
                {/* Newer clients dropped the background class and take a prop for it instead. */}
                <SteamSpinner background="transparent" />
            </div>
        </>
    );
};
