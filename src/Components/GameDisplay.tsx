import { Focusable, DialogButton, Marquee, showContextMenu, Menu, MenuItem, showModal, ProgressBar, FocusableProps, afterPatch, Button, joinClassNames, ConfirmModal, Navigation, FooterLegendProps } from "@decky/ui";
import { FC, useEffect, useRef, useState } from "react";
import { FaCog, FaSlidersH } from "react-icons/fa";
import { EditorAction, ExecuteGetGameDetailsArgs, ExecuteGetGameSizeArgs, GameSize, MenuAction, ProgressUpdate } from "../Types/Types";
import { ConfEditor } from "../ConfEditor";
import { BatEditor } from "../BatEditor";
import Logger from "../Utils/logger";
import { ExeRunner } from "../ExeRunner";
import { DlcManager } from "../DlcManager";
import { getAppDetails } from '../Utils/utils';
import { ScrollableWindow } from '../ScrollableWindow';
import { appActionButtonClasses, basicAppDetailsClasses } from '../staticClasses';
import { executeAction } from '../Utils/executeAction';
import { QueueItem, installQueue } from '../Utils/installQueue';


interface GameDisplayProperties {
    name: string;
    shortName: string;
    closeModal?: any;
    images: string[];
    installer: () => void;
    uninstaller: () => void;
    steamClientID: string;
    runner: () => void;
    description: string;
    installing: boolean;
    progress: ProgressUpdate;
    editors: EditorAction[];
    cancelInstall: () => void;
    initActionSet: string;
    actions: MenuAction[];
    resetLaunchOptions: () => void;
    updater: () => void;
    scriptRunner: (actionSet: string, actionId: string, args: any) => void;
    reloadData: () => void;
    onExeExit: () => void;
    queueItem?: QueueItem;
}


const GameDisplay: FC<GameDisplayProperties> = (
    {
        closeModal,
        name,
        shortName,
        images,
        steamClientID,
        installer,
        uninstaller,
        cancelInstall,
        runner,
        description,
        installing,
        progress,
        editors,
        initActionSet,
        actions,
        resetLaunchOptions,
        scriptRunner,
        reloadData,
        onExeExit,
        queueItem
    }
) => {
    const logger = new Logger("GameDisplay");
    const isInstalled = !!steamClientID;
    const [gameSize, setGameSize] = useState('');
    const [hasUpdate, setHasUpdate] = useState(false);

    logger.log(`initActionSet: ${initActionSet}`);
    const contextMenu = (e: any) => {
        showContextMenu(
            <Menu label="Configuration" cancelText="Cancel" onCancel={() => { }}>
                {editors.map((editor) => {
                    return <MenuItem onSelected={
                        () => {
                            if (editor.Type == "IniEditor")
                                showModal(<ConfEditor initActionSet={initActionSet} initAction={editor.InitActionId} contentId={editor.ContentId} refreshParent={reloadData} />);
                            if (editor.Type == "FileEditor")
                                showModal(<BatEditor initActionSet={initActionSet} initAction={editor.InitActionId} contentId={editor.ContentId} refreshParent={reloadData} />);
                        }
                    }>{editor.Title}</MenuItem>;
                })}

            </Menu>,
            e.currentTarget ?? window
        );
    };

    const actionsMenu = (e: any) => {
        showContextMenu(
            <Menu label="Actions" cancelText="Cancel" onCancel={() => { }}>
                {isInstalled &&
                    <MenuItem onSelected={() => showModal(<ExeRunner initActionSet={initActionSet} initAction="GetExeActions" contentId={steamClientID} shortName={shortName} refreshParent={reloadData} onExeExit={onExeExit} closeParent={closeModal} />)}>
                        Run exe in Game folder
                    </MenuItem>
                }
                {isInstalled &&
                    <>
                        <MenuItem onSelected={resetLaunchOptions}>Reset Launch Options</MenuItem>

                    </>
                }
                <MenuItem onSelected={() => showModal(<ConfirmModal strTitle="Confirm" strDescription={"Uninstall " + name + "?"} onOK={() => { uninstaller(); }} />)}> {/*pass uninstall fn like this so it doesn't wait for the async fn to close the modal */}
                    Uninstall Game
                </MenuItem>
                {isInstalled && initActionSet === 'GOGActions' &&
                    <MenuItem onSelected={() => showModal(<DlcManager initActionSet={initActionSet} shortName={shortName} name={name} refreshParent={reloadData} />)}>
                        Install/Remove DLCs
                    </MenuItem>
                }
                {actions && actions.length > 0 && actions.map((action) => {
                    const mustBeInstalled = action.InstalledOnly != undefined && action.InstalledOnly == true;
                    const show = isInstalled || !mustBeInstalled;

                    if (show)
                        return <MenuItem onSelected={
                            async () => {
                                const args = {
                                    shortname: shortName,
                                    steamClientID: "",
                                    startDir: "",
                                    compatToolName: "",
                                    inputData: "",
                                    gameId: "",
                                    appId: ""
                                };
                                if (isInstalled) {
                                    logger.debug("steamClientID: ", steamClientID, action);
                                    const details = await getAppDetails(steamClientID);
                                    if (details == null) {
                                        logger.error("details is null"); return;
                                    }
                                    else {
                                        logger.debug("details: ", details);
                                        const compatToolName = details.strCompatToolName;
                                        const startDir = details.strShortcutStartDir;
                                        args.startDir = startDir;
                                        args.compatToolName = compatToolName;
                                        args.steamClientID = steamClientID;
                                        args.gameId = steamClientID;
                                        args.appId = steamClientID;
                                    }
                                }
                                if (action.Type == "ScriptActionConfirm") {
                                    showModal(<ConfirmModal strTitle="Confirm" strDescription={action.Title + '?'} onOK={() => { scriptRunner(initActionSet, action.ActionId, args); }} />);
                                }
                                else {
                                    scriptRunner(initActionSet, action.ActionId, args);
                                }
                            }
                        }>
                            {action.Title}
                        </MenuItem>;
                    else
                        return null;

                })}

            </Menu>,
            e.currentTarget ?? window
        );
    };

    useEffect(() => {
        setGameSize('');
        setHasUpdate(false);
        (async () => {
            const gameSizeResult = await executeAction<ExecuteGetGameSizeArgs, GameSize>(initActionSet, 'GetGameSize', { shortname: shortName, installed: String(isInstalled) });
            if (!gameSizeResult) return;
            setGameSize(gameSizeResult.Content.Size);
        })();
        // Only the real storefronts (Epic/GOG/Amazon) implement a CheckUpdate action.
        // Local-library extensions (Itchio, RPGMaker, ...) have no update mechanism, so
        // calling CheckUpdate on them just throws a spurious "Action failed" toast. Gate it.
        const UPDATE_CAPABLE_SETS = ['EpicActions', 'GOGActions', 'AmazonActions'];
        if (isInstalled && UPDATE_CAPABLE_SETS.includes(initActionSet)) {
            (async () => {
                try {
                    const updateResult = await executeAction<ExecuteGetGameDetailsArgs, boolean>(initActionSet, 'CheckUpdate', { shortname: shortName });
                    if (updateResult && updateResult.Content === true) {
                        setHasUpdate(true);
                    }
                } catch (e) {
                    logger.debug('Update check failed', e);
                }
            })();
        }
    }, [isInstalled]);

    const focusableProps: FooterLegendProps = !isInstalled ? {} :
        {
            onOptionsButton: () => {
                closeModal && closeModal();
                Navigation.Navigate(`/library/app/${steamClientID}`)
            },
            onOptionsActionDescription: 'Go to Steam App Page'
        };

    return (
        <>
            <div
                style={{
                    padding: '20px 24px',
                    background: 'linear-gradient(0deg, #77777712, transparent)'
                    // background: 'linear-gradient(0deg, #0000007d, transparent)'
                }}
            >
                <ImageMarquee sources={images} height='165px' />
            </div>
            <FocusOnMount
                style={{
                    display: 'grid',
                    gridTemplateColumns: '340px auto',
                    flex: 'auto',
                    gap: '40px',
                    padding: '20px 24px',
                    background: 'radial-gradient(155.42% 100% at 0% 0%, #060a0e 0 0%, #0e141b 100%)'
                }}
                {...focusableProps}
            >
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '30px 0' }}>
                    <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{name}</div>
                    <div>
                        {installing ? (
                            <div key={'download'} style={{ margin: '5px 2px 10px', animation: 'fadeIn .3s ease-in-out forwards' }}>
                                <div style={{ marginBottom: '5px', color: '#969696', fontSize: '11px', lineHeight: '11px' }}>
                                    {progress.Description}
                                </div>
                                <ProgressBar nProgress={progress.Percentage} />
                            </div>
                        ) : (
                            <div key={'size'} style={{ margin: '0 2px 5px', animation: 'fadeIn .3s ease-in-out forwards' }}>
                                {hasUpdate && (
                                    <div style={{ color: '#f59e0b', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>
                                        Update Available
                                    </div>
                                )}
                                {!!gameSize && (
                                    <div style={{ color: '#969696', fontSize: '11px', lineHeight: '11px' }}>
                                        {gameSize}
                                    </div>
                                )}
                            </div>
                        )}
                        <Focusable style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '15px', height: '40px' }}>
                            <div
                                className={joinClassNames(basicAppDetailsClasses.AppActionButton, appActionButtonClasses.PlayButtonContainer, installing || steamClientID == "" ? '' : appActionButtonClasses.Green)}
                                style={{ height: '100%', width: '100%' }}
                            >
                                <Button
                                    style={{ display: 'flex', justifyContent: 'left', fontSize: '14px' }}
                                    className={installing ? 'DialogButton' : joinClassNames(appActionButtonClasses.PlayButton, appActionButtonClasses.ButtonChild)}
                                    onClick={installing ? cancelInstall : !isInstalled ? installer : runner}
                                >
                                    {getButtonLabel(installing, isInstalled, hasUpdate, queueItem)}
                                </Button>
                            </div>
                            <div style={{ display: 'flex', gap: '15px', height: '100%' }}>
                                {/* actions.length > 0 && ( */}
                                <DialogButton
                                    onClick={actionsMenu}
                                    style={{ width: "48px", minWidth: 'initial', padding: 'initial' }}
                                >
                                    <FaSlidersH style={{ verticalAlign: 'middle' }} />
                                </DialogButton>
                                {/* ) */}
                                {editors.length > 0 && (
                                    <DialogButton
                                        onClick={contextMenu}
                                        style={{ width: "48px", minWidth: 'initial', padding: 'initial' }}
                                    >
                                        <FaCog style={{ verticalAlign: 'middle' }} />
                                    </DialogButton>
                                )}
                            </div>
                        </Focusable>
                    </div>
                </div>
                <div style={{ width: '100%', padding: '8px 0', color: '#c2c0c0' }}>
                    <ScrollableWindow height='100%' onCancel={closeModal} {...focusableProps}>
                        <div
                            style={{ paddingRight: '10px', whiteSpace: 'pre-wrap' }}
                            dangerouslySetInnerHTML={{ __html: sanitizeHtml(description) }}
                        />
                        {steamClientID && (<div style={{ marginTop: '20px' }}>
                            Steam Client ID: {steamClientID}
                        </div>)}
                        {installing && queueItem && (
                            <div style={{ marginTop: '10px' }}>
                                <DialogButton
                                    onClick={() => {
                                        closeModal && closeModal();
                                        Navigation.Navigate('/gamevault-downloads');
                                    }}
                                    style={{ fontSize: '12px', padding: '6px 12px', minWidth: 'initial' }}
                                >
                                    View Downloads
                                </DialogButton>
                            </div>
                        )}
                    </ScrollableWindow>
                </div>
            </FocusOnMount>
        </>
    );
};

function getButtonLabel(installing: boolean, isInstalled: boolean, hasUpdate: boolean, queueItem?: QueueItem): string {
    if (installing) {
        if (queueItem?.status === "queued") {
            const pos = installQueue.getQueuePosition(queueItem.shortname);
            return pos > 0 ? `Queued (#${pos})` : 'Queued';
        }
        if (queueItem?.status === "downloading") return 'Cancel Download';
        if (queueItem?.status === "installing") return 'Installing...';
        return 'Cancel';
    }
    if (!isInstalled) {
        // Check if queue is currently processing other items
        if (installQueue.isProcessing) return 'Add to Queue';
        return 'Install Game';
    }
    return hasUpdate ? 'Play Game (Update Available)' : 'Play Game';
}

interface ImageMarqueeProps {
    sources: string[];
    height: string;
}

const ImageMarquee: FC<ImageMarqueeProps> = ({ sources, height }) => {
    const [key, setKey] = useState(0); //used to force marquee to remount so it works properly
    const ref = useRef<HTMLDivElement>(null);

    const checkOverflow = () => {
        if (ref.current?.parentElement?.parentElement) {
            const hasOverflow = ref.current.parentElement.parentElement.clientWidth < ref.current.scrollWidth;
            if (hasOverflow) setKey(1);
        }
    };

    return (
        <Marquee key={key} play={true} center={true} delay={0} speed={10}>
            <div key={'content'} style={{ height: height }} ref={ref}>
                {sources.map((src: string) => (
                    <MarqueeImage
                        src={src}
                        onLoad={checkOverflow}
                    />
                ))}
            </div>
        </Marquee>
    );
};

interface MarqueeImageProps {
    src: string;
    onLoad: () => void;
}

const MarqueeImage: FC<MarqueeImageProps> = ({ src, onLoad }) => {
    const [isImgLoaded, setIsImgLoaded] = useState(false);
    const [error, setError] = useState(false);

    useEffect(onLoad, [isImgLoaded]);
    return error ? null :
        <img
            key={src}
            style={{
                height: '100%',
                borderRadius: '3px',
                opacity: isImgLoaded ? 1 : 0,
                margin: isImgLoaded ? '0 8px' : 0,
                transition: 'opacity 1.5s ease',
            }}
            src={src}
            onLoad={() => setIsImgLoaded(true)}
            onError={() => setError(true)}
        />;
};

// Older clients build Focusable with forwardRef, so its render can be patched to reach
// the navigation node. Newer clients (React 19) make it a plain function component with
// nothing to patch; there the mounted element is focused instead.
const focusableHasRender = typeof (Focusable as any)?.render === 'function';

const FocusOnMount: FC<FocusableProps> = (props) => {
    const [shouldFocus, setShouldFocus] = useState(true);
    const elementRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (focusableHasRender) return;
        const target = elementRef.current?.querySelector<HTMLElement>('button, [tabindex]') ?? elementRef.current;
        target?.focus();
    }, []);

    if (!focusableHasRender) {
        return <Focusable ref={elementRef} {...props} />;
    }

    const focusable = <Focusable {...props} />;

    if (shouldFocus) {
        afterPatch(focusable.type, 'render', (_: any, ret: any) => {
            setShouldFocus(() => {
                ret.props.value.BTakeFocus(3);
                return false;
            });
            return ret;
        }, { singleShot: true });
    }

    return focusable;
};

function sanitizeHtml(html: string): string {
    // Strip script tags, event handlers, and javascript: URLs
    return html
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/\s+on\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]*)/gi, '')
        .replace(/javascript\s*:/gi, '');
}

export default GameDisplay;
