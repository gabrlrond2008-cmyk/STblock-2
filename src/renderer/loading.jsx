import React from 'react';
import {productName} from '../../package.json';

import mascotGif from '../branding/stblock-mascot.gif';
import logoMark from '../branding/stblock-logo-mark.png';
import styles from './loading.css';

const LoadingElement = () => (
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
            <div className={styles.loadingStatus}>Cargando interfaz...</div>
        </div>
    </div>
);

export default <LoadingElement />;
