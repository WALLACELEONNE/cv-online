"use client";

import { resumeData } from '@/data/resume';
import styles from './About.module.css';

export default function About() {
    return (
        <section id="about" className={styles.section}>
            <div className="container">
                <h2 className="section-title">Sobre Mim</h2>
                <p className="section-subtitle">Minha jornada profissional e acadêmica</p>

                <div className={styles.content}>
                    <div className={styles.textBlock}>
                        <p className={styles.text}>{resumeData.basics.summary}</p>
                        <p className={styles.text}>
                            Atualmente focado em transformar processos complexos em soluções eficientes
                            no setor do agronegócio, utilizando o poder do ecossistema SAP S/4HANA
                            integrado a automações modernas.
                        </p>
                    </div>

                    <div className={styles.stats}>
                        <div className={styles.statCard}>
                            <span className={styles.statNumber}>7+</span>
                            <span className={styles.statLabel}>Anos de Experiência</span>
                        </div>
                        <div className={styles.statCard}>
                            <span className={styles.statNumber}>10+</span>
                            <span className={styles.statLabel}>Projetos Entregues</span>
                        </div>
                        <div className={styles.statCard}>
                            <span className={styles.statNumber}>S/4</span>
                            <span className={styles.statLabel}>Especialista HANA</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
