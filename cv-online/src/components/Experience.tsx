"use client";

import { resumeData } from '@/data/resume';
import styles from './Experience.module.css';
import { Briefcase } from 'lucide-react';

export default function Experience() {
    return (
        <section id="experience" className={styles.section}>
            <div className="container">
                <h2 className="section-title">Experiência Profissional</h2>
                <p className="section-subtitle">Minha trajetória e impacto nas empresas</p>

                <div className={styles.timeline}>
                    {resumeData.work.map((job, index) => (
                        <div key={index} className={styles.timelineItem}>
                            <div className={styles.dot}>
                                <Briefcase size={16} />
                            </div>
                            <div className={styles.content}>
                                <div className={styles.header}>
                                    <h3 className={styles.role}>{job.position}</h3>
                                    <span className={styles.company}>{job.name}</span>
                                    <span className={styles.period}>{job.startDate} - {job.endDate}</span>
                                </div>

                                {job.summary && <p className={styles.summary}>{job.summary}</p>}

                                <ul className={styles.highlights}>
                                    {job.highlights.map((highlight, idx) => (
                                        <li key={idx} className={styles.highlight}>{highlight}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
