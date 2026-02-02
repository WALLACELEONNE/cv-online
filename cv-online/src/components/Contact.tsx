"use client";

import { resumeData } from '@/data/resume';
import styles from './Contact.module.css';
import { Mail, Phone, Linkedin, MapPin, Github } from 'lucide-react';

export default function Contact() {
    return (
        <footer id="contact" className={styles.footer}>
            <div className="container">
                <div className={styles.content}>
                    <div className={styles.cta}>
                        <h2 className={styles.title}>Vamos Trabalhar Juntos?</h2>
                        <p className={styles.subtitle}>
                            Estou sempre aberto a novos desafios e oportunidades de impactar negócios com tecnologia.
                        </p>
                        <a href={`mailto:${resumeData.basics.email}`} className={styles.btnCta}>
                            Diga Olá
                        </a>
                    </div>

                    <div className={styles.infoGrid}>
                        <div className={styles.infoItem}>
                            <Mail className={styles.icon} />
                            <div className={styles.details}>
                                <span className={styles.label}>Email</span>
                                <a href={`mailto:${resumeData.basics.email}`} className={styles.value}>
                                    {resumeData.basics.email}
                                </a>
                            </div>
                        </div>

                        <div className={styles.infoItem}>
                            <Phone className={styles.icon} />
                            <div className={styles.details}>
                                <span className={styles.label}>Telefone / WhatsApp</span>
                                <span className={styles.value}>{resumeData.basics.phone}</span>
                            </div>
                        </div>

                        <div className={styles.infoItem}>
                            <MapPin className={styles.icon} />
                            <div className={styles.details}>
                                <span className={styles.label}>Localização</span>
                                <span className={styles.value}>
                                    {resumeData.basics.location.city}, {resumeData.basics.location.region}
                                </span>
                            </div>
                        </div>

                        <div className={styles.infoItem}>
                            <div className={styles.socials}>
                                <a href={resumeData.basics.profiles[0].url} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                                    <Linkedin size={24} />
                                </a>
                                <a href={resumeData.basics.profiles[1].url} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                                    <Github size={24} />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                <div className={styles.copyright}>
                    <p>© {new Date().getFullYear()} Wallace Cardoso. Todos os direitos reservados.</p>
                </div>
            </div>
        </footer>
    );
}
