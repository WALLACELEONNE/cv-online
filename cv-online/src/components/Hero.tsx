"use client";

import styles from './Hero.module.css';
import { resumeData } from '@/data/resume';
import { ArrowRight, Download } from 'lucide-react';

export default function Hero() {
    return (
        <section className={styles.hero} id="home">
            <div className={`container ${styles.container}`}>
                <div className={styles.content}>
                    <p className={styles.greeting}>Olá, eu sou</p>
                    <h1 className={styles.name}>{resumeData.basics.name}</h1>
                    <h2 className={styles.role}>
                        {resumeData.basics.label} <span className="gradient-text">.</span>
                    </h2>
                    <p className={styles.summary}>
                        Especialista em SAP S/4HANA, Automação e Infraestrutura de TI.
                        Transformando complexidade em eficiência no agronegócio.
                    </p>

                    <div className={styles.actions}>
                        <a href="#contact" className={styles.btnPrimary}>
                            Entre em Contato <ArrowRight size={18} />
                        </a>
                        <a href="/Wallace_Cardoso_curriculo.pdf" download className={styles.btnSecondary}>
                            Download CV <Download size={18} />
                        </a>
                    </div>
                </div>

                <div className={styles.visual}>
                    {/* Abstract visual element or image placeholder */}
                    <div className={styles.circle}></div>
                    <div className={styles.circle2}></div>
                </div>
            </div>
        </section>
    );
}
