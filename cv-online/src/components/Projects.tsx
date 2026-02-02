"use client";

import { resumeData } from '@/data/resume';
import styles from './Projects.module.css';
import { Github, ExternalLink, Folder } from 'lucide-react';

export default function Projects() {
    return (
        <section id="projects" className={styles.section}>
            <div className="container">
                <h2 className="section-title">Projetos em Destaque</h2>
                <p className="section-subtitle">Alguns trabalhos que demonstram minhas competências</p>

                <div className={styles.grid}>
                    {resumeData.projects.map((project, index) => (
                        <div key={index} className={styles.card}>
                            <div className={styles.cardHeader}>
                                <div className={styles.folderIcon}>
                                    <Folder size={40} strokeWidth={1.5} />
                                </div>
                                <div className={styles.links}>
                                    {project.link.label === "GitHub" && (
                                        <a href={project.link.href} target="_blank" rel="noopener noreferrer">
                                            <Github size={20} />
                                        </a>
                                    )}
                                    {project.link.href && (
                                        <a href={project.link.href} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink size={20} />
                                        </a>
                                    )}
                                </div>
                            </div>

                            <h3 className={styles.projectTitle}>{project.title}</h3>
                            <p className={styles.description}>{project.description}</p>

                            <ul className={styles.techStack}>
                                {project.techStack.map((tech) => (
                                    <li key={tech} className={styles.tech}>{tech}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
