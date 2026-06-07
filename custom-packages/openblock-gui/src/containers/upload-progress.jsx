import PropTypes from 'prop-types';
import React from 'react';
import bindAll from 'lodash.bindall';

import {connect} from 'react-redux';
import {compose} from 'redux';
import {injectIntl, intlShape, defineMessages} from 'react-intl';

import VM from 'openblock-vm';
import analytics from '../lib/analytics';
import {closeUploadProgress} from '../reducers/modals';
import {showAlertWithTimeout} from '../reducers/alerts';

import UploadProgressComponent, {PHASES} from '../components/upload-progress/upload-progress.jsx';
import stBlockSmallIcon from '../../../../src/branding/stblock-icon.png';

const getDisplayDevice = (deviceData, deviceId, deviceName) => {
    const device = deviceData.find(dev => dev.deviceId === deviceId);
    const customDeviceId = localStorage.getItem('stb_selected_device');
    const customVisuals = {
        'stbBoardV2': {
            name: 'STBoard V2',
            connectionSmallIconURL: stBlockSmallIcon
        },
        'stBoardExtension': {
            name: 'STBoard extension',
            connectionSmallIconURL: stBlockSmallIcon
        }
    };
    const customDevice = customVisuals[customDeviceId];
    return customDevice ? {...(device || {}), ...customDevice} : device;
};

const messages = defineMessages({
    uploadErrorMessage: {
        defaultMessage: 'Upload error',
        description: 'Prompt for upload error',
        id: 'gui.uploadProgress.uploadErrorMessage'
    },
    uploadTimeout: {
        defaultMessage: 'Upload timeout',
        description: 'Prompt for upload timeout',
        id: 'gui.uploadProgress.uploadTimeoutMessage'
    }
});

const UPLOAD_TIMEOUT_TIME = 30 * 1000; // 30s (reduced from 60s)
const AUTO_CLOSE_TIME = 3 * 1000; // 3s
const STDOUT_THROTTLE_MS = 50; // throttle stdout updates to 50ms

class UploadProgress extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleAbort',
            'handleAutoSaveProject',
            'handleCancel',
            'handleConnectionLostError',
            'handleHelp',
            'handleSetUploadAbortEnabled',
            'handleStdout',
            'handleStdoutThrottled',
            'handleUploadError',
            'handleUploadSuccess',
            'handleUploadTimeout',
            'handleStopAutoClose'
        ]);
        this.state = {
            extension: getDisplayDevice(this.props.deviceData, props.deviceId, props.deviceName),
            phase: PHASES.uploading,
            peripheralName: null,
            abortEnabled: false,
            text: '',
            autoCloseCount: AUTO_CLOSE_TIME
        };
        this._stdoutBuffer = '';
        this._stdoutTimer = null;
        this._aborted = false;
        this._autoCloseInterval = null;
        // if the upload progress stack some seconds with out any info.
        // set state to timeout let user could colse the modal.
        this.uploadTimeout = setTimeout(() => this.handleUploadTimeout(), UPLOAD_TIMEOUT_TIME);
        analytics.event({
            category: 'devices',
            action: 'uploading',
            label: this.props.deviceId
        });
        this.scrollableRef = React.createRef();
    }
    componentDidMount () {
        this.props.vm.on('PERIPHERAL_UPLOAD_STDOUT', this.handleStdout);
        this.props.vm.on('PERIPHERAL_UPLOAD_ERROR', this.handleUploadError);
        this.props.vm.on('PERIPHERAL_CONNECTION_LOST_ERROR', this.handleConnectionLostError);
        this.props.vm.on('PERIPHERAL_UPLOAD_SUCCESS', this.handleUploadSuccess);
        this.props.vm.on('PERIPHERAL_SET_UPLOAD_ABORT_ENABLED', this.handleSetUploadAbortEnabled);
    }
    componentDidUpdate (prevProps) {
        if (
            prevProps.deviceId !== this.props.deviceId ||
            prevProps.deviceName !== this.props.deviceName ||
            prevProps.deviceData !== this.props.deviceData
        ) {
            this.setState({
                extension: getDisplayDevice(this.props.deviceData, this.props.deviceId, this.props.deviceName)
            });
        }
    }
    componentWillUnmount () {
        this.props.vm.removeListener('PERIPHERAL_UPLOAD_STDOUT', this.handleStdout);
        this.props.vm.removeListener('PERIPHERAL_UPLOAD_ERROR', this.handleUploadError);
        this.props.vm.removeListener('PERIPHERAL_CONNECTION_LOST_ERROR', this.handleConnectionLostError);
        this.props.vm.removeListener('PERIPHERAL_UPLOAD_SUCCESS', this.handleUploadSuccess);
        this.props.vm.removeListener('PERIPHERAL_SET_UPLOAD_ABORT_ENABLED', this.handleSetUploadAbortEnabled);
        clearTimeout(this.uploadTimeout);
        clearTimeout(this._stdoutTimer);
        clearInterval(this._autoCloseInterval);
    }
    handleAutoSaveProject () {
        const {ipcRenderer} = window.require('electron');
        if (!ipcRenderer) return;
        ipcRenderer.invoke('get-last-project-path').then(lastPath => {
            if (!lastPath) return;
            this.props.vm.saveProjectSb3().then(blob => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    ipcRenderer.invoke('save-project-direct', {
                        path: lastPath,
                        data: reader.result
                    }).catch(() => {});
                };
                reader.readAsArrayBuffer(blob);
            }).catch(() => {});
        }).catch(() => {});
    }
    handleAbort () {
        this._aborted = true;
        this.props.vm.abortUploadToPeripheral(this.props.deviceId);
        clearTimeout(this.uploadTimeout);
        clearInterval(this._autoCloseInterval);
        this.setState({abortEnabled: false, phase: PHASES.aborted, text: this.state.text + '\r\nUpload aborted by user\r\n'});
        setTimeout(() => this.handleCancel(), 1500);
    }
    handleCancel () {
        this.props.oncloseUploadProgress();
    }
    handleHelp () {
        window.open(this.state.extension.helpLink, '_blank');
        analytics.event({
            category: 'devices',
            action: 'upload help',
            label: this.props.deviceId
        });
    }
    handleStdout (data) {
        this._stdoutBuffer += data.message;
        if (!this._stdoutTimer) {
            this._stdoutTimer = setTimeout(this.handleStdoutThrottled, STDOUT_THROTTLE_MS);
        }
        clearTimeout(this.uploadTimeout);
        this.uploadTimeout = setTimeout(() => this.handleUploadTimeout(), UPLOAD_TIMEOUT_TIME);
    }
    handleStdoutThrottled () {
        this._stdoutTimer = null;
        const text = this._stdoutBuffer;
        this._stdoutBuffer = '';
        this.setState(prevState => ({
            text: prevState.text + text
        }));
        if (this.scrollableRef.current) {
            this.scrollableRef.current.scrollToBottom();
        }
    }
    handleSetUploadAbortEnabled (enabled) {
        this.setState({abortEnabled: Boolean(enabled)});
    }
    handleConnectionLostError (data) {
        clearTimeout(this.uploadTimeout);
        const deviceInfo = data && data.deviceId ? data.deviceId : '';
        this.setState({
            text: `${this.state.text}Connection lost: ${deviceInfo}\r\n`,
            phase: PHASES.error
        });
        this.props.onUploadError();
        setTimeout(() => {
            if (!this._aborted) {
                this.handleCancel();
            }
        }, 3000);
    }
    handleUploadError (data) {
        if (this.state.phase === PHASES.success || this._aborted) return;
        clearTimeout(this.uploadTimeout);
        const msg = data && data.message ? data.message : '';
        this.setState({
            text: `${this.state.text}${msg}\r\n${this.props.intl.formatMessage(messages.uploadErrorMessage)}\r\n`,
            phase: PHASES.error
        });
        this.props.onUploadError();
        analytics.event({
            category: 'devices',
            action: 'upload error',
            label: this.props.deviceId
        });
    }
    handleUploadSuccess (aborted) {
        clearTimeout(this.uploadTimeout);
        if (aborted || this._aborted) {
            this.setState({phase: PHASES.aborted});
        } else {
            this.setState({phase: PHASES.success});
            this.props.onUploadSuccess();
            this.handleAutoSaveProject();
        }
        let count = AUTO_CLOSE_TIME;
        this._autoCloseInterval = setInterval(() => {
            count -= 1000;
            this.setState({autoCloseCount: count});
            if (count <= 0) {
                clearInterval(this._autoCloseInterval);
                this._autoCloseInterval = null;
                this.handleCancel();
            }
        }, 1000);
    }
    handleUploadTimeout () {
        clearTimeout(this.uploadTimeout);
        this.setState({
            text: `${this.state.text}\r\n${this.props.intl.formatMessage(messages.uploadTimeout)}`,
            phase: PHASES.timeout
        });
        this.props.onUploadError();
        analytics.event({
            category: 'devices',
            action: 'upload timeout',
            label: this.props.deviceId
        });
    }
    handleStopAutoClose () {
        if (this._autoCloseInterval) {
            clearInterval(this._autoCloseInterval);
            this._autoCloseInterval = null;
            this.setState({autoCloseCount: 0});
        }
    }

    render () {
        return (
            <UploadProgressComponent
                connectionSmallIconURL={this.state.extension && this.state.extension.connectionSmallIconURL}
                name={this.state.extension && this.state.extension.name}
                abortEnabled={this.state.abortEnabled}
                autoCloseCount={this.state.autoCloseCount}
                onAbort={this.handleAbort}
                onCancel={this.handleCancel}
                onHelp={this.handleHelp}
                onStopAutoClose={this.handleStopAutoClose}
                text={this.state.text}
                phase={this.state.phase}
                scrollableRef={this.scrollableRef}
            />
        );
    }
}

UploadProgress.propTypes = {
    deviceData: PropTypes.instanceOf(Array).isRequired,
    deviceId: PropTypes.string.isRequired,
    deviceName: PropTypes.string,
    intl: intlShape.isRequired,
    vm: PropTypes.instanceOf(VM).isRequired,
    oncloseUploadProgress: PropTypes.func.isRequired,
    onUploadError: PropTypes.func.isRequired,
    onUploadSuccess: PropTypes.func.isRequired
};

const mapStateToProps = state => ({
    deviceData: state.scratchGui.deviceData.deviceData,
    deviceId: state.scratchGui.device.deviceId,
    deviceName: state.scratchGui.device.deviceName
});

const mapDispatchToProps = dispatch => ({
    oncloseUploadProgress: () => dispatch(closeUploadProgress()),
    onUploadError: () => showAlertWithTimeout(dispatch, 'uploadError'),
    onUploadSuccess: () => showAlertWithTimeout(dispatch, 'uploadSuccess')
});

export default compose(
    injectIntl,
    connect(
        mapStateToProps,
        mapDispatchToProps
    )
)(UploadProgress);
