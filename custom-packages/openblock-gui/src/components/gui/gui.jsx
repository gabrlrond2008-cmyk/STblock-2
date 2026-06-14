import classNames from 'classnames';
import omit from 'lodash.omit';
import PropTypes from 'prop-types';
import React from 'react';
import {defineMessages, FormattedMessage, injectIntl, intlShape} from 'react-intl';
import {connect} from 'react-redux';
import MediaQuery from 'react-responsive';
import VM from 'openblock-vm';
import Renderer from 'scratch-render';

import Blocks from '../../containers/blocks.jsx';
import TargetPane from '../../containers/target-pane.jsx';
import StageWrapper from '../../containers/stage-wrapper.jsx';
import Loader from '../loader/loader.jsx';
import Box from '../box/box.jsx';
import MenuBar from '../menu-bar/menu-bar.jsx';
import CostumeLibrary from '../../containers/costume-library.jsx';
import BackdropLibrary from '../../containers/backdrop-library.jsx';
import Watermark from '../../containers/watermark.jsx';
import Hardware from '../../containers/hardware.jsx';
import HardwareHeader from '../../containers/hardware-header.jsx';

// eslint-disable-next-line no-unused-vars
import Backpack from '../../containers/backpack.jsx';
import WebGlModal from '../../containers/webgl-modal.jsx';
import TipsLibrary from '../../containers/tips-library.jsx';
import Cards from '../../containers/cards.jsx';
import Alerts from '../../containers/alerts.jsx';
import DragLayer from '../../containers/drag-layer.jsx';
import ConnectionModal from '../../containers/connection-modal.jsx';
import UploadProgress from '../../containers/upload-progress.jsx';
import TelemetryModal from '../telemetry-modal/telemetry-modal.jsx';
import UpdateModal from '../../containers/update-modal.jsx';
import StbBoardPinoutModal from '../stbboard-pinout-modal/stbboard-pinout-modal.jsx';

import layout, {STAGE_SIZE_MODES} from '../../lib/layout-constants';
import {resolveStageSize} from '../../lib/screen-utils';

import styles from './gui.css';
import addExtensionIcon from './icon--extensions.svg';
import codeIcon from './icon--code.svg';
import simuladorIcon from './icon--simulador.svg';

const messages = defineMessages({
    addExtension: {
        id: 'gui.gui.addExtension',
        description: 'Button to add an extension in the target pane',
        defaultMessage: 'Add Extension'
    }
});

// Cache this value to only retrieve it once the first time.
// Assume that it doesn't change for a session.
let isRendererSupported = null;

const GUIComponent = props => {
    const {
        accountNavOpen,
        activeTabIndex,
        alertsVisible,
        authorId,
        authorThumbnailUrl,
        authorUsername,
        basePath,
        backdropLibraryVisible,
        // eslint-disable-next-line no-unused-vars
        backpackHost,
        // eslint-disable-next-line no-unused-vars
        backpackVisible,
        blocksTabVisible,
        cardsVisible,
        canChangeLanguage,
        canCreateNew,
        canEditTitle,
        canManageFiles,
        canRemix,
        canSave,
        canCreateCopy,
        canShare,
        canUseCloud,
        children,
        connectionModalVisible,
        costumesTabVisible,
        uploadProgressVisible,
        costumeLibraryVisible,
        updateModalVisible,
        enableCommunity,
        intl,
        isCreating,
        isFullScreen,
        isPlayerOnly,
        isRtl,
        isShared,
        isTelemetryEnabled,
        loading,
        logo,
        renderLogin,
        onClickAbout,
        onClickAccountNav,
        onCloseAccountNav,
        onLogOut,
        onOpenRegistration,
        onToggleLoginOpen,
        onAbortUpdate,
        onActivateCostumesTab,
        onActivateSoundsTab,
        onActivateTab,
        onClickLogo,
        onClickCheckUpdate,
        onClickUpdate,
        onClickClearCache,
        onClickInstallDriver,
        onExtensionButtonClick,
        onProjectTelemetryEvent,
        onRequestCloseBackdropLibrary,
        onRequestCloseCostumeLibrary,
        onRequestCloseTelemetryModal,
        onSeeCommunity,
        onShare,
        onShowPrivacyPolicy,
        onStartSelectingFileUpload,
        onShowMessageBox,
        onTelemetryModalCancel,
        onTelemetryModalOptIn,
        onTelemetryModalOptOut,
        showComingSoon,
        soundsTabVisible,
        stageSizeMode,
        targetIsStage,
        telemetryModalVisible,
        tipsLibraryVisible,
        vm,
        isRealtimeMode,
        isSimulatorOpen,
        onToggleSimulator,
        ...componentProps
    } = omit(props, 'dispatch');
    if (children) {
        return <Box {...componentProps}>{children}</Box>;
    }

    if (isRendererSupported === null) {
        isRendererSupported = Renderer.isSupported();
    }

    const isElectron = navigator.userAgent.toLowerCase().indexOf(' electron/') > -1;
    const [showWebSimulatorNotice, setShowWebSimulatorNotice] = React.useState(false);
    const [stbBoardPinoutVisible, setStbBoardPinoutVisible] = React.useState(false);
    React.useEffect(() => {
        const handleShowPinout = () => setStbBoardPinoutVisible(true);
        window.addEventListener('show-stbboard-pinout', handleShowPinout);
        return () => window.removeEventListener('show-stbboard-pinout', handleShowPinout);
    }, []);

    const iframeRef = React.useRef(null);

    const performSimulation = (iframe) => {
        if (!vm || !vm.runtime) return;
        const device = vm.runtime.getDevice();
        let deviceId = 'arduinoUno';
        if (device && device.deviceId) {
            deviceId = device.deviceId;
        }

        let code = '';
        try {
            const workspace = window.ScratchBlocks.getMainWorkspace();
            code = window.ScratchBlocks.Python.workspaceToCode(workspace);
        } catch (e) {
            code = '';
        }

        const compatMap = {
            'arduinoUno': 'arduino-uno',
            'arduinoNano': 'arduino-nano',
            'arduinoMega2560': 'arduino-mega',
            'arduinoMega': 'arduino-mega',
            'esp32': 'esp32',
            'stbBoardV2': 'arduino-mega',
            'stbBoardV2_mega': 'arduino-mega'
        };

        iframe.contentWindow.postMessage({
            action: 'SIMULATE',
            code: code,
            boardId: compatMap[deviceId] || deviceId
        }, 'http://127.0.0.1:8000');
    };

    React.useEffect(() => {
        if (activeTabIndex === 1 && iframeRef.current && iframeRef.current.contentWindow) {
            performSimulation(iframeRef.current);
        }
    }, [activeTabIndex]);

    return (<MediaQuery minWidth={layout.fullSizeMinWidth}>{isFullSize => {
        const stageSize = resolveStageSize(stageSizeMode, isFullSize);

        return isPlayerOnly ? (
            <StageWrapper
                isFullScreen={isFullScreen}
                isRendererSupported={isRendererSupported}
                isRtl={isRtl}
                loading={loading}
                stageSize={STAGE_SIZE_MODES.large}
                vm={vm}
            >
                {alertsVisible ? (
                    <Alerts
                        vm={vm}
                        className={styles.alertsContainer}
                    />
                ) : null}
            </StageWrapper>
        ) : (
            <Box
                className={styles.pageWrapper}
                dir={isRtl ? 'rtl' : 'ltr'}
                {...componentProps}
            >
                {telemetryModalVisible ? (
                    <TelemetryModal
                        isRtl={isRtl}
                        isTelemetryEnabled={isTelemetryEnabled}
                        onCancel={onTelemetryModalCancel}
                        onOptIn={onTelemetryModalOptIn}
                        onOptOut={onTelemetryModalOptOut}
                        onRequestClose={onRequestCloseTelemetryModal}
                        onShowPrivacyPolicy={onShowPrivacyPolicy}
                    />
                ) : null}
                {loading ? (
                    <Loader />
                ) : null}
                {showWebSimulatorNotice ? (
                    <div style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(4, 10, 20, 0.68)',
                        zIndex: 9999,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '24px'
                    }}>
                        <div style={{
                            width: 'min(520px, 100%)',
                            background: 'linear-gradient(180deg, #0f1730 0%, #0a1122 100%)',
                            border: '1px solid rgba(30, 187, 88, 0.35)',
                            borderRadius: '16px',
                            boxShadow: '0 18px 60px rgba(0, 0, 0, 0.45)',
                            color: '#fff',
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                padding: '18px 20px',
                                borderBottom: '1px solid rgba(255,255,255,0.08)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <div>
                                    <div style={{fontSize: '18px', fontWeight: 'bold'}}>Simulación Avanzada Disponible</div>
                                    <div style={{fontSize: '12px', color: 'rgba(255,255,255,0.68)', marginTop: '4px'}}>
                                        STBlock cuenta con simulaciones electrónicas integradas mediante Velxio.
                                    </div>
                                </div>
                                <button
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        color: 'rgba(255,255,255,0.75)',
                                        cursor: 'pointer',
                                        fontSize: '20px',
                                        lineHeight: 1
                                    }}
                                    onClick={() => setShowWebSimulatorNotice(false)}
                                >
                                    ×
                                </button>
                            </div>
                            <div style={{padding: '20px'}}>
                                <p style={{margin: 0, fontSize: '14px', lineHeight: 1.6, color: 'rgba(255,255,255,0.86)'}}>
                                    Para disfrutar la experiencia completa de simulación, compilación y pruebas con dispositivos,
                                    descarga la versión de escritorio de STBlock.
                                </p>
                                <p style={{margin: '14px 0 0', fontSize: '14px', lineHeight: 1.6, color: 'rgba(255,255,255,0.72)'}}>
                                    En la versión web puedes explorar STBlock, programar y conocer que las simulaciones están
                                    disponibles como parte del entorno de escritorio.
                                </p>
                                <div style={{display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px'}}>
                                    <button
                                        style={{
                                            background: 'rgba(255,255,255,0.06)',
                                            color: '#fff',
                                            border: '1px solid rgba(255,255,255,0.12)',
                                            padding: '10px 14px',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontWeight: 'bold',
                                            fontSize: '12px'
                                        }}
                                        onClick={() => setShowWebSimulatorNotice(false)}
                                    >
                                        Continuar en la web
                                    </button>
                                    <a
                                        href="https://stbacademy.net/descargar/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            background: '#1F6F5F',
                                            color: '#fff',
                                            border: '1px solid #1F6F5F',
                                            padding: '10px 14px',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontWeight: 'bold',
                                            fontSize: '12px',
                                            textDecoration: 'none'
                                        }}
                                    >
                                        Descargar escritorio
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : null}
                {isCreating ? (
                    <Loader messageId="gui.loader.creating" />
                ) : null}
                {isRendererSupported ? null : (
                    <WebGlModal isRtl={isRtl} />
                )}
                {tipsLibraryVisible ? (
                    <TipsLibrary />
                ) : null}
                {cardsVisible ? (
                    <Cards />
                ) : null}
                {alertsVisible ? (
                    <Alerts
                        vm={vm}
                        className={styles.alertsContainer}
                    />
                ) : null}
                {connectionModalVisible ? (
                    <ConnectionModal
                        vm={vm}
                    />
                ) : null}
                {uploadProgressVisible ? (
                    <UploadProgress
                        vm={vm}
                    />
                ) : null}
                {costumeLibraryVisible ? (
                    <CostumeLibrary
                        vm={vm}
                        onRequestClose={onRequestCloseCostumeLibrary}
                    />
                ) : null}
                {backdropLibraryVisible ? (
                    <BackdropLibrary
                        vm={vm}
                        onRequestClose={onRequestCloseBackdropLibrary}
                    />
                ) : null}
                {updateModalVisible ? (
                    <UpdateModal
                        vm={vm}
                        onAbortUpdate={onAbortUpdate}
                        onClickUpdate={onClickUpdate}
                        onShowMessageBox={onShowMessageBox}
                    />
                ) : null}
                {stbBoardPinoutVisible ? (
                    <StbBoardPinoutModal
                        onClose={() => setStbBoardPinoutVisible(false)}
                    />
                ) : null}
                <MenuBar
                    accountNavOpen={accountNavOpen}
                    authorId={authorId}
                    authorThumbnailUrl={authorThumbnailUrl}
                    authorUsername={authorUsername}
                    canChangeLanguage={canChangeLanguage}
                    canCreateCopy={canCreateCopy}
                    canCreateNew={canCreateNew}
                    canEditTitle={canEditTitle}
                    canManageFiles={canManageFiles}
                    canRemix={canRemix}
                    canSave={canSave}
                    canShare={canShare}
                    className={styles.menuBarPosition}
                    enableCommunity={enableCommunity}
                    isShared={isShared}
                    logo={logo}
                    renderLogin={renderLogin}
                    showComingSoon={showComingSoon}
                    onClickAbout={onClickAbout}
                    onClickAccountNav={onClickAccountNav}
                    onClickLogo={onClickLogo}
                    onCloseAccountNav={onCloseAccountNav}
                    onLogOut={onLogOut}
                    onOpenRegistration={onOpenRegistration}
                    onProjectTelemetryEvent={onProjectTelemetryEvent}
                    onSeeCommunity={onSeeCommunity}
                    onShare={onShare}
                    onStartSelectingFileUpload={onStartSelectingFileUpload}
                    onShowMessageBox={onShowMessageBox}
                    onToggleLoginOpen={onToggleLoginOpen}
                    onClickCheckUpdate={onClickCheckUpdate}
                    onClickClearCache={onClickClearCache}
                    onClickInstallDriver={onClickInstallDriver}
                />
                <Box className={styles.bodyWrapper}>
                    <Box className={styles.flexWrapper}>
                        <Box
                            className={classNames(styles.stageAndTargetWrapper, styles[stageSize],
                                isRealtimeMode ? styles.showStage : styles.hideStage)}
                        >
                            <StageWrapper
                                isFullScreen={isFullScreen}
                                isRendererSupported={isRendererSupported}
                                isRtl={isRtl}
                                stageSize={stageSize}
                                vm={vm}
                            />
                            <Box className={styles.targetWrapper}>
                                <TargetPane
                                    stageSize={stageSize}
                                    vm={vm}
                                />
                            </Box>
                        </Box>
                        {(isRealtimeMode === false) ? (
                            <Hardware
                                vm={vm}
                                stageSize={stageSize}
                            />
                        ) : null}
                        <Box className={styles.editorWrapper}>
                            <div className={styles.tabs}>
                                <div className={styles.tabList}>
                                    <div
                                        className={classNames(styles.tab, {[styles.isSelected]: activeTabIndex === 0})}
                                        onClick={() => onActivateTab(0)}
                                        role="tab"
                                        style={{cursor: 'pointer'}}
                                    >
                                        <img
                                            draggable={false}
                                            src={codeIcon}
                                        />
                                        <FormattedMessage
                                            defaultMessage="Code"
                                            description="Button to get to the code panel"
                                            id="gui.gui.codeTab"
                                        />
                                    </div>
                                    <div
                                        className={classNames(styles.tab, {[styles.isSelected]: activeTabIndex === 1})}
                                        onClick={() => onActivateTab(1)}
                                        role="tab"
                                        style={{cursor: 'pointer'}}
                                    >
                                        <img
                                            draggable={false}
                                            src={simuladorIcon}
                                        />
                                        <FormattedMessage
                                            defaultMessage="Simulator"
                                            description="Button to get to the simulator panel"
                                            id="gui.gui.simulatorTab"
                                        />
                                    </div>
                                </div>
                                <div className={styles.tabPanel}>
                                    <div style={{
                                        opacity: activeTabIndex === 0 ? 1 : 0,
                                        pointerEvents: activeTabIndex === 0 ? 'auto' : 'none',
                                        position: 'relative',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        flexGrow: 1
                                    }}>
                                        <Box className={styles.blocksWrapper}>
                                            <Blocks
                                                canUseCloud={canUseCloud}
                                                grow={1}
                                                isVisible={true}
                                                options={{
                                                    media: `${basePath}static/blocks-media/`
                                                }}
                                                stageSize={stageSize}
                                                vm={vm}
                                                onShowMessageBox={onShowMessageBox}
                                            />
                                        </Box>
                                        <Box className={styles.extensionButtonContainer}>
                                            <button
                                                className={styles.extensionButton}
                                                title={intl.formatMessage(messages.addExtension)}
                                                onClick={onExtensionButtonClick}
                                            >
                                                <img
                                                    className={styles.extensionButtonIcon}
                                                    draggable={false}
                                                    src={addExtensionIcon}
                                                />
                                            </button>
                                        </Box>
                                        <Box className={styles.watermark}>
                                            <Watermark />
                                        </Box>
                                    </div>
                                    {activeTabIndex === 1 && (
                                        <Box className={styles.simuladorPanel}>
                                            <iframe
                                                ref={iframeRef}
                                                src='http://127.0.0.1:8000/velxio/index.html#/editor'
                                                style={{width: '100%', height: '100%', border: 'none'}}
                                                title="Velxio Simulator"
                                                onLoad={() => {
                                                    if (iframeRef.current && iframeRef.current.contentWindow) {
                                                        performSimulation(iframeRef.current);
                                                    }
                                                }}
                                            />
                                        </Box>
                                    )}
                                </div>
                            </div>
                            {/*
                                    backpackVisible ? (
                                        <Backpack host={backpackHost} />
                                    ) : null
                                */}
                        </Box>
                    </Box>
                    <DragLayer />
                    {(isRealtimeMode === false) ? (
                        <HardwareHeader
                            vm={vm}
                            stageSize={stageSize}
                        />) : null
                    }
                </Box>
            </Box>
        );
    }}</MediaQuery>);
};

GUIComponent.propTypes = {
    accountNavOpen: PropTypes.bool,
    activeTabIndex: PropTypes.number,
    authorId: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]), // can be false
    authorThumbnailUrl: PropTypes.string,
    authorUsername: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]), // can be false
    backdropLibraryVisible: PropTypes.bool,
    backpackHost: PropTypes.string,
    backpackVisible: PropTypes.bool,
    basePath: PropTypes.string,
    blocksTabVisible: PropTypes.bool,
    canChangeLanguage: PropTypes.bool,
    canCreateCopy: PropTypes.bool,
    canCreateNew: PropTypes.bool,
    canEditTitle: PropTypes.bool,
    canManageFiles: PropTypes.bool,
    canRemix: PropTypes.bool,
    canSave: PropTypes.bool,
    canShare: PropTypes.bool,
    canUseCloud: PropTypes.bool,
    cardsVisible: PropTypes.bool,
    children: PropTypes.node,
    costumeLibraryVisible: PropTypes.bool,
    costumesTabVisible: PropTypes.bool,
    enableCommunity: PropTypes.bool,
    intl: intlShape.isRequired,
    isCreating: PropTypes.bool,
    isFullScreen: PropTypes.bool,
    isPlayerOnly: PropTypes.bool,
    isRtl: PropTypes.bool,
    isShared: PropTypes.bool,
    loading: PropTypes.bool,
    logo: PropTypes.string,
    onActivateCostumesTab: PropTypes.func,
    onActivateSoundsTab: PropTypes.func,
    onActivateTab: PropTypes.func,
    onClickAccountNav: PropTypes.func,
    onClickLogo: PropTypes.func,
    onClickCheckUpdate: PropTypes.func,
    onAbortUpdate: PropTypes.func,
    onClickUpdate: PropTypes.func,
    onClickClearCache: PropTypes.func,
    onClickInstallDriver: PropTypes.func,
    onCloseAccountNav: PropTypes.func,
    onExtensionButtonClick: PropTypes.func,
    onLogOut: PropTypes.func,
    onOpenRegistration: PropTypes.func,
    onRequestCloseBackdropLibrary: PropTypes.func,
    onRequestCloseCostumeLibrary: PropTypes.func,
    onRequestCloseTelemetryModal: PropTypes.func,
    onSeeCommunity: PropTypes.func,
    onShare: PropTypes.func,
    onShowPrivacyPolicy: PropTypes.func,
    onStartSelectingFileUpload: PropTypes.func,
    onShowMessageBox: PropTypes.func.isRequired,
    onTabSelect: PropTypes.func,
    onTelemetryModalCancel: PropTypes.func,
    onTelemetryModalOptIn: PropTypes.func,
    onTelemetryModalOptOut: PropTypes.func,
    onToggleLoginOpen: PropTypes.func,
    renderLogin: PropTypes.func,
    showComingSoon: PropTypes.bool,
    soundsTabVisible: PropTypes.bool,
    stageSizeMode: PropTypes.oneOf(Object.keys(STAGE_SIZE_MODES)),
    targetIsStage: PropTypes.bool,
    telemetryModalVisible: PropTypes.bool,
    tipsLibraryVisible: PropTypes.bool,
    vm: PropTypes.instanceOf(VM).isRequired,
    isRealtimeMode: PropTypes.bool
};
GUIComponent.defaultProps = {
    backpackHost: null,
    backpackVisible: false,
    basePath: './',
    canChangeLanguage: true,
    canCreateNew: false,
    canEditTitle: false,
    canManageFiles: true,
    canRemix: false,
    canSave: false,
    canCreateCopy: false,
    canShare: false,
    canUseCloud: false,
    enableCommunity: false,
    isCreating: false,
    isShared: false,
    loading: false,
    showComingSoon: false,
    stageSizeMode: STAGE_SIZE_MODES.large
};

const mapStateToProps = state => ({
    // This is the button's mode, as opposed to the actual current state
    stageSizeMode: state.scratchGui.stageSize.stageSize
});

export default injectIntl(connect(
    mapStateToProps
)(GUIComponent));
