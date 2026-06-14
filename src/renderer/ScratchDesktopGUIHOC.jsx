import {ipcRenderer, clipboard} from 'electron';
import {dialog} from '@electron/remote';
import * as remote from '@electron/remote/renderer';
import bindAll from 'lodash.bindall';
import omit from 'lodash.omit';
import PropTypes from 'prop-types';
import React from 'react';
import {connect} from 'react-redux';
import GUIComponent from 'openblock-gui/src/components/gui/gui.jsx';
import {FormattedMessage} from 'react-intl';

import {
    LoadingState,
    LoadingStates,
    onLoadedProject,
    requestNewProject,
    requestProjectUpload
} from 'openblock-gui/src/reducers/project-state';
import defaultProject from 'openblock-gui/src/lib/default-project/project-data';
import {
    openLoadingProject,
    closeLoadingProject,
    openDeviceLibrary,
    openTelemetryModal,
    openUpdateModal
} from 'openblock-gui/src/reducers/modals';
import {setUpdate} from 'openblock-gui/src/reducers/update';
import {setDeviceData} from 'openblock-gui/src/reducers/device-data';
import {setProjectTitle} from 'openblock-gui/src/reducers/project-title';
import {setUploadMode, setSupportSwitchMode} from 'openblock-gui/src/reducers/program-mode';

import analytics, {initialAnalytics} from 'openblock-gui/src/lib/analytics';
import MessageBoxType from 'openblock-gui/src/lib/message-box.js';
import {makeDeviceLibrary} from 'openblock-gui/src//lib/libraries/devices/index.jsx';

import ElectronStorageHelper from '../common/ElectronStorageHelper';

import showPrivacyPolicy from './showPrivacyPolicy';

const ScratchDesktopGUIHOC = function (WrappedComponent) {
    class ScratchDesktopGUIComponent extends React.Component {
        constructor (props) {
            super(props);
            this.state = {
                isLoadingLastProject: false,
                lastProjectInfo: null,
                showStartScreen: false,
                guiKey: 0
            };
            bindAll(this, [
                'handleAutoDetectDevice',
                'handleContinueLastProject',
                'handleOpenDeviceFlow',
                'handleProjectTelemetryEvent',
                'handleSetTitleFromSave',
                'handleShowMessageBox',
                'handleStorageInit',
                'handleUpdateProjectTitle'
            ]);

            // Set loading state immediately
            this.props.onHasInitialProject(false, this.props.loadingState);

            // Close loading modal immediately
            this.props.onLoadingCompleted();
            ipcRenderer.send('loading-completed');

            // Force device/upload mode from the start so stage is hidden and code panel is shown
            this.props.onSetUploadMode();
            this.props.onSetSupportSwitchMode(false);

            ipcRenderer.send('set-locale', this.props.locale);
        }
        componentDidMount () {
            navigator.clipboard.readText = () => Promise.resolve(clipboard.readText());

            // Auto-load: skip start screen, go directly to device mode
            this.initDeviceMode();

            // Signal main process that GUI has fully mounted and rendered
            // This ensures the window only becomes visible after everything is ready
            ipcRenderer.send('app-fully-loaded');

            ipcRenderer.on('setTitleFromSave', this.handleSetTitleFromSave);
            ipcRenderer.invoke('get-last-project-info').then(lastProjectInfo => {
                this.setState({lastProjectInfo});
            });
            ipcRenderer.on('setUpdate', (event, args) => {
                this.props.onSetUpdate(args);
            });
            ipcRenderer.on('setUserId', (event, args) => {
                initialAnalytics(args);
                analytics.send({hitType: 'pageview', page: '/community/electron'});
            });
            ipcRenderer.on('setPlatform', (event, args) => {
                this.platform = args;
            });
            ipcRenderer.on('auto-detect-device', this.handleAutoDetectDevice);
        }
        componentDidUpdate (prevProps) {
            if (prevProps.locale !== this.props.locale) {
                ipcRenderer.send('set-locale', this.props.locale);
            }
            if (this.props.loadingState === LoadingState.ERROR) {
                this.props.onHasInitialProject(false, this.props.loadingState);
            }
        }
        componentWillUnmount () {
            ipcRenderer.removeListener('setTitleFromSave', this.handleSetTitleFromSave);
            ipcRenderer.removeListener('auto-detect-device', this.handleAutoDetectDevice);
        }
        handleClickAbout () {
            ipcRenderer.send('open-about-window');
        }
        handleClickLicense () {
            ipcRenderer.send('open-license-window');
        }
        handleClickCheckUpdate () {
            ipcRenderer.send('reqeustCheckUpdate');
        }
        handleClickUpdate () {
            ipcRenderer.send('reqeustUpdate');
        }
        handleAbortUpdate () {
            ipcRenderer.send('abortUpdate');
        }
        handleClickClearCache () {
            ipcRenderer.send('clearCache');
        }
        handleClickInstallDriver () {
            ipcRenderer.send('installDriver');
        }
        handleProjectTelemetryEvent (event, metadata) {
            ipcRenderer.send(event, metadata);
        }
        handleSetTitleFromSave (event, args) {
            this.handleUpdateProjectTitle(args.title);
        }
        handleStorageInit (storageInstance) {
            storageInstance.addHelper(new ElectronStorageHelper(storageInstance));
        }
        handleAutoDetectDevice (event, {deviceId, name, pnpid, candidates}) {
            if (!this.props.vm || !this.props.vm.extensionManager || !this.props.vm.runtime) return;

            const currentDevice = this.props.vm.runtime.getDevice();
            if (currentDevice && currentDevice.deviceId === deviceId) return;

            const deviceData = (this._deviceDataList || []).find(d => d.deviceId === deviceId);
            if (!deviceData) return;

            this.props.vm.extensionManager.loadDeviceURL(deviceData)
                .then(() => {
                    this.props.vm.extensionManager.getDeviceExtensionsList()
                        .then(() => {
                            this.props.vm.installDeviceExtensions(
                                deviceData.deviceExtensions || []
                            );
                        })
                        .catch(() => {});
                })
                .catch(() => {});
        }
        async handleContinueLastProject () {
            if (this.state.isLoadingLastProject) return;

            this.setState({isLoadingLastProject: true});
            try {
                const lastProject = await ipcRenderer.invoke('load-last-project-data');
                if (!lastProject || !lastProject.projectData) {
                    throw new Error('No se encontro el proyecto reciente guardado.');
                }

                // Mount GUI first, then load project
                this.setState({
                    showStartScreen: false
                });

                this.props.onRequestProjectUpload(this.props.loadingState);
                await this.props.vm.loadProject(lastProject.projectData);
                this.props.onLoadedProject(LoadingState.LOADING_VM_FILE_UPLOAD, true);
                this.props.onSetProjectTitle(lastProject.title);
                this.setState({
                    isLoadingLastProject: false,
                    lastProjectInfo: {
                        path: lastProject.path,
                        title: lastProject.title
                    }
                });
            } catch (e) {
                this.setState({isLoadingLastProject: false});
                dialog.showMessageBox(remote.getCurrentWindow(), {
                    type: 'error',
                    title: 'No se pudo abrir el proyecto',
                    message: 'El ultimo proyecto guardado no se pudo cargar.',
                    detail: e.message
                });
            }
        }
        initDeviceMode () {
            // Guard: VM might not be ready yet
            if (!this.props.vm || !this.props.vm.extensionManager || !this.props.vm.runtime) return;

            // Load device list, load default project, then auto-select a default device
            Promise.all([
                this.props.vm.extensionManager.getDeviceList()
                    .then(data => {
                        this._deviceDataList = makeDeviceLibrary(data);
                        this.props.onSetDeviceData(this._deviceDataList);
                    })
                    .catch(() => {
                        this._deviceDataList = makeDeviceLibrary();
                        this.props.onSetDeviceData(this._deviceDataList);
                    }),
                defaultProject()
            ]).then(([, projectJson]) => {
                this.setState({showStartScreen: false, guiKey: Date.now()}, () => {
                    this.props.onLoadingStarted();
                    this.props.vm.loadProject(projectJson)
                        .then(() => {
                            this.props.onLoadedProject(this.props.loadingState, false, true);
                            this.props.onLoadingCompleted();
                            // Auto-select default device
                            const defaultDevice = (this._deviceDataList || []).find(d =>
                                d.deviceId === 'arduinoUno' || d.deviceId === 'stbBoardV2'
                            );
                            if (defaultDevice) {
                                this.props.vm.extensionManager.loadDeviceURL(defaultDevice)
                                    .then(() => {
                                        // Install device extensions
                                        this.props.vm.extensionManager.getDeviceExtensionsList()
                                            .then(() => {
                                                this.props.vm.installDeviceExtensions(
                                                    defaultDevice.deviceExtensions || []
                                                );
                                            })
                                            .catch(() => {});
                                    })
                                    .catch(() => {});
                            }
                            // Force upload mode
                            this.props.vm.runtime.setRealtimeMode(false);
                        })
                        .catch(() => {
                            this.props.onLoadingCompleted();
                        });
                });
            });
        }
        async handleOpenDeviceFlow () {
            this.setState({showStartScreen: false, guiKey: Date.now()}, async () => {
                try {
                    this.props.onLoadingStarted();
                    const projectJson = defaultProject();
                    await this.props.vm.loadProject(projectJson);
                    this.props.onLoadedProject(this.props.loadingState, false, true);
                } catch (e) {
                    console.error('Failed to load default project:', e);
                } finally {
                    this.props.onLoadingCompleted();
                }
                window.setTimeout(() => {
                    this.props.onOpenDeviceLibrary();
                }, 120);
            });
        }
        handleUpdateProjectTitle (newTitle) {
            this.setState({projectTitle: newTitle});
        }
        handleShowMessageBox (type, message) {
            if (this.platform === 'win32') {
                let options;
                if (type === MessageBoxType.confirm) {
                    options = {
                        type: 'warning',
                        buttons: ['Ok', 'Cancel'],
                        message: message
                    };
                } else if (type === MessageBoxType.alert) {
                    options = {
                        type: 'error',
                        message: message
                    };
                }
                const result = dialog.showMessageBoxSync(remote.getCurrentWindow(), options);
                if (result === 0) {
                    return true;
                }
                return false;
            }
            if (type === 'confirm') {
                return confirm(message);
            }
            return alert(message);
        }
        render () {
            const childProps = omit(this.props, Object.keys(ScratchDesktopGUIComponent.propTypes));
            const isEditorReady = [
                LoadingState.SHOWING_WITH_ID,
                LoadingState.SHOWING_WITHOUT_ID
            ].includes(this.props.loadingState);

            return (
                <React.Fragment>
                    <WrappedComponent
                        key={this.state.guiKey}
                        canEditTitle
                        canModifyCloudData={false}
                        canSave={false}
                        isScratchDesktop
                        onClickAbout={[
                            {
                                title: (<FormattedMessage
                                    defaultMessage="About"
                                    description="Menu bar item for about"
                                    id="gui.desktopMenuBar.about"
                                />),
                                onClick: () => this.handleClickAbout()
                            },
                            {
                                title: (<FormattedMessage
                                    defaultMessage="License"
                                    description="Menu bar item for license"
                                    id="gui.desktopMenuBar.license"
                                />),
                                onClick: () => this.handleClickLicense()
                            },
                            {
                                title: (<FormattedMessage
                                    defaultMessage="Privacy policy"
                                    description="Menu bar item for privacy policy"
                                    id="gui.menuBar.privacyPolicy"
                                />),
                                onClick: () => showPrivacyPolicy()
                            },
                            {
                                title: (<FormattedMessage
                                    defaultMessage="Data settings"
                                    description="Menu bar item for data settings"
                                    id="gui.menuBar.dataSettings"
                                />),
                                onClick: () => this.props.onTelemetrySettingsClicked()
                            }
                        ]}
                        onClickLogo={this.handleClickLogo}
                        onClickCheckUpdate={this.handleClickCheckUpdate}
                        onClickUpdate={this.handleClickUpdate}
                        onAbortUpdate={this.handleAbortUpdate}
                        onClickInstallDriver={this.handleClickInstallDriver}
                        onClickClearCache={this.handleClickClearCache}
                        onProjectTelemetryEvent={this.handleProjectTelemetryEvent}
                        onShowMessageBox={this.handleShowMessageBox}
                        onShowPrivacyPolicy={showPrivacyPolicy}
                        onStorageInit={this.handleStorageInit}
                        onUpdateProjectTitle={this.handleUpdateProjectTitle}

                        // allow passed-in props to override any of the above
                        {...childProps}
                    />
                </React.Fragment>
            );
        }
    }

    ScratchDesktopGUIComponent.propTypes = {
        loadingState: PropTypes.oneOf(LoadingStates),
        locale: PropTypes.string.isRequired,
        onHasInitialProject: PropTypes.func,
        onLoadedProject: PropTypes.func,
        onLoadingCompleted: PropTypes.func,
        onLoadingStarted: PropTypes.func,
        onRequestNewProject: PropTypes.func,
        onRequestProjectUpload: PropTypes.func,
        onOpenDeviceLibrary: PropTypes.func,
        onSetProjectTitle: PropTypes.func,
        onTelemetrySettingsClicked: PropTypes.func,
        onSetDeviceData: PropTypes.func.isRequired,
        onSetUpdate: PropTypes.func,
        onSetUploadMode: PropTypes.func,
        onSetSupportSwitchMode: PropTypes.func,
        vm: GUIComponent.WrappedComponent.propTypes.vm
    };
    const mapStateToProps = state => {
        const loadingState = state.scratchGui.projectState.loadingState;
        return {
            loadingState: loadingState,
            locale: state.locales.locale,
            vm: state.scratchGui.vm
        };
    };
    const mapDispatchToProps = dispatch => ({
        onLoadingStarted: () => dispatch(openLoadingProject()),
        onLoadingCompleted: () => dispatch(closeLoadingProject()),
        onHasInitialProject: (hasInitialProject, loadingState) => {
            if (hasInitialProject) {
                return dispatch(requestProjectUpload(loadingState));
            }

            dispatch({
                type: 'scratch-gui/project-state/RETURN_TO_SHOWING'
            });
        },
        onLoadedProject: (loadingState, loadSuccess) => {
            const canSaveToServer = false;
            const action = onLoadedProject(loadingState, canSaveToServer, loadSuccess);
            if (action) {
                return dispatch(action);
            }
        },
        onOpenDeviceLibrary: () => dispatch(openDeviceLibrary()),
        onRequestNewProject: () => dispatch(requestNewProject(false)),
        onRequestProjectUpload: loadingState => dispatch(requestProjectUpload(loadingState)),
        onSetDeviceData: data => dispatch(setDeviceData(data)),
        onSetProjectTitle: title => dispatch(setProjectTitle(title)),
        onSetUploadMode: () => dispatch(setUploadMode()),
        onSetSupportSwitchMode: state => dispatch(setSupportSwitchMode(state)),
        onSetUpdate: arg => {
            dispatch(setUpdate(arg));
            dispatch(openUpdateModal());
        },
        onTelemetrySettingsClicked: () => dispatch(openTelemetryModal())
    });

    return connect(mapStateToProps, mapDispatchToProps)(ScratchDesktopGUIComponent);
};

export default ScratchDesktopGUIHOC;
