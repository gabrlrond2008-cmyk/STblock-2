import React from 'react';
import {ipcRenderer} from 'electron';
import {productName} from '../../package.json';

import mascotGif from '../branding/stblock-mascot.gif';
import logoMark from '../branding/stblock-logo-mark.png';
import styles from './loading.css';

class LoadingElement extends React.Component {
    constructor (props) {
        super(props);
        this.state = {
            status: 'Cargando interfaz...'
        };
    }
    componentDidMount () {
        ipcRenderer.on('loading-status', (event, status) => {
            this.setState({status});
        });
    }
    componentWillUnmount () {
        ipcRenderer.removeAllListeners('loading-status');
    }
    render () {
        return (
            <div className={styles.loadingBox}>
                <div className={styles.loadingGlow} />
                <div className={styles.loadingCard}>
                    <div className={styles.heroFrame}>
                        <div className={styles.heroPulse} />
                        <img
                            alt={`${productName} mascota`}
                            src={mascotGif}
                            className={styles.loadingMascot}
                        />
                        <img
                            alt={`${productName} logo`}
                            src={logoMark}
                            className={styles.loadingLogoOverlay}
                        />
                    </div>
                    <h1 className={styles.loadingTitle}>{productName}</h1>
                    <p className={styles.loadingSubtitle}>Programacion visual y robotica</p>
                    <div className={styles.loadingStatus}>{this.state.status}</div>
                </div>
            </div>
        );
    }
}

export default <LoadingElement />;
