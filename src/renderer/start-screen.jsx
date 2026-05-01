import PropTypes from 'prop-types';
import React from 'react';

import logoImage from '../branding/stb-academy-logo.png';
import logoMark from '../branding/stblock-logo-mark.png';
import mascotImage from '../branding/stblock-mascot.png';

import styles from './start-screen.css';

const StartScreen = ({
    isEditorReady,
    isLoadingLastProject,
    lastProjectInfo,
    onContinueProject,
    onOpenDevice,
    onOpenGame
}) => (
    <div className={styles.overlay}>
        <div className={styles.panel}>
            <section className={styles.heroCard}>
                <div className={styles.brandRow}>
                    <img
                        alt="STBlock"
                        className={styles.brandMark}
                        src={logoMark}
                    />
                    <div className={styles.brandText}>
                        <span className={styles.eyebrow}>STB Academy</span>
                        <h1 className={styles.title}>Bienvenido a STBlock</h1>
                    </div>
                </div>
                <div className={styles.mascotWrap}>
                    <img
                        alt="Mascota STBlock"
                        className={styles.mascot}
                        src={mascotImage}
                    />
                </div>
            </section>

            <section className={styles.actionsCard}>
                <div className={styles.actionHeader}>
                    <span className={styles.sectionLabel}>Inicio</span>
                    <h2 className={styles.sectionTitle}>Elige una opcion</h2>
                </div>

                <div className={styles.options}>
                    <button
                        className={`${styles.optionButton} ${styles.optionButtonPrimary}`}
                        disabled={!isEditorReady}
                        onClick={onOpenGame}
                        type="button"
                    >
                        <div className={styles.optionTop}>
                            <h3 className={styles.optionTitle}>Programar juego</h3>
                        </div>
                    </button>

                    <button
                        className={`${styles.optionButton} ${styles.optionButtonSecondary}`}
                        disabled={!isEditorReady}
                        onClick={onOpenDevice}
                        type="button"
                    >
                        <div className={styles.optionTop}>
                            <h3 className={styles.optionTitle}>Programar dispositivo</h3>
                        </div>
                    </button>
                </div>

                {lastProjectInfo ? (
                    <button
                        className={styles.continueButton}
                        disabled={!isEditorReady || isLoadingLastProject}
                        onClick={onContinueProject}
                        type="button"
                    >
                        <h3 className={styles.continueTitle}>{isLoadingLastProject ? 'Abriendo...' : 'Continuar'}</h3>
                        <p className={styles.continueProject}>{lastProjectInfo.title}</p>
                    </button>
                ) : (
                    <div className={styles.continueEmpty}>
                        <img
                            alt="STB Academy"
                            src={logoImage}
                            style={{width: '180px', maxWidth: '100%', marginBottom: '0.8rem'}}
                        />
                        <div className={styles.loadingText}>
                            {isEditorReady ?
                                'Aun no hay proyecto reciente.' :
                                'Preparando...'}
                        </div>
                    </div>
                )}
            </section>
        </div>
    </div>
);

StartScreen.propTypes = {
    isEditorReady: PropTypes.bool,
    isLoadingLastProject: PropTypes.bool,
    lastProjectInfo: PropTypes.shape({
        path: PropTypes.string,
        title: PropTypes.string
    }),
    onContinueProject: PropTypes.func.isRequired,
    onOpenDevice: PropTypes.func.isRequired,
    onOpenGame: PropTypes.func.isRequired
};

export default StartScreen;
