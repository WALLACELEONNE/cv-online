"use client";

import { resumeData } from '@/data/resume';
import styles from './Education.module.css';
import { GraduationCap, Award } from 'lucide-react';

export default function Education() {
    return (
        <section className={styles.section}>
            <div className="container">
                <h2 className="section-title">Educação e Certificações</h2>
                <p className="section-subtitle">Minha base acadêmica e aperfeiçoamento contínuo</p>

                <div className={styles.grid}>
                    <div className={styles.column}>
                        <div className={styles.header}>
                            <GraduationCap size={32} className={styles.icon} />
                            <h3 className={styles.title}>Formação Acadêmica</h3>
                        </div>

                        {resumeData.education.map((edu, index) => (
                            <div key={index} className={styles.card}>
                                <h4 className={styles.institution}>{edu.institution}</h4>
                                <p className={styles.degree}>{edu.studyType} em {edu.area}</p>
                                <span className={styles.date}>Previsão: {edu.endDate}</span>
                            </div>
                        ))}
                    </div>

                    <div className={styles.column}>
                        <div className={styles.header}>
                            <Award size={32} className={styles.icon} />
                            <h3 className={styles.title}>Certificações</h3>
                        </div>

                        <div className={styles.certGrid}>
                            {resumeData.certifications.map((cert, index) => (
                                <div key={index} className={styles.certCard}>
                                    <span className={styles.certName}>{cert.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
