"use client";

import { resumeData } from '@/data/resume';
import styles from './Skills.module.css';

export default function Skills() {
    return (
        <section id="skills" className={styles.section}>
            <div className="container">
                <h2 className="section-title">Habilidades Técnicas</h2>
                <p className="section-subtitle">Tecnologias e ferramentas que domino</p>

                <div className={styles.grid}>
                    {resumeData.skills.map((category) => (
                        <div key={category.name} className={styles.card}>
                            <h3 className={styles.categoryTitle}>{category.name}</h3>
                            <div className={styles.skillsList}>
                                {category.keywords.map((skill) => (
                                    <span key={skill} className={styles.skillTag}>
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
