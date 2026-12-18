import ProgressStatus from '../ProgressStatus';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { request } from '../api';
import { useAuth } from '../auth/useAuth';
import { getProgress, useProgress } from '../useProgress';
import styles from './HomePage.module.css';

export default function HomePage() {
    const { user } = useAuth();

    const [subjects, setSubjects] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        async function loadSubjects() {
            try {
                const data = await request('/subjects', { signal: controller.signal });
                setSubjects(data);
            } catch (error) {
                if (error.name !== 'AbortError') setFailed(true);
            }
        }

        loadSubjects();
        return () => controller.abort();
    }, []);

    return (
        <>
            <section className={styles.hero}>
                <div>
                    {user ? (
                        <>
                            <h1>Hej, {user.username}</h1>
                            {subjects && <ProgressCard subjects={subjects} />}
                        </>
                    ) : (
                        <>
                            <h1>Bliv skarpere <br />på <em>Java.</em></h1>
                            <p>Vælg et emne, og prøv kræfter med et spørgsmål.
                                Få hints og feedback fra din AI-underviser undervejs.</p>
                            <Link className="primary" to="/subjects">Udforsk emner <span>→</span></Link>
                        </>
                    )}
                </div>
                <img src="/study.svg" alt="" width="530" height="370" />
            </section>

            <section>
                <div className={styles.heading}>
                    <h2>Grundlæggende Java</h2>
                    <Link to="/subjects">Se alle emner →</Link>
                </div>
                {failed && <p role="alert">Emnerne kunne ikke hentes. Prøv at genindlæse siden.</p>}
                {!failed && !subjects && <p>Henter emner…</p>}
                <div className={styles.topics}>
                    {subjects?.slice(0, 3).map((subject, index) => (
                        <Link to={`/subjects?emne=${subject.id}`} key={subject.id}>
                            <div>
                                <code aria-hidden="true">{['>_', '{ }', 'if'][index]}</code>
                                <span aria-hidden="true">↗</span>
                            </div>
                            <h3>{subject.name}</h3>
                            <small>{subject.questions?.length ?? 0} spørgsmål</small>
                        </Link>
                    ))}
                </div>
            </section>
        </>
    );
}

function ProgressCard({ subjects }) {
    const { answered, status, sync } = useProgress();
    const questions = subjects.flatMap(subject => subject.questions ?? []);
    const { count, total, percent } = getProgress(questions, answered);

    return (
        <div className={styles.card}>
            <div
                className={styles.ring}
                role="progressbar"
                aria-label="Besvarede spørgsmål"
                aria-valuenow={percent}
                aria-valuetext={`${count} af ${total} spørgsmål besvaret`}
                style={{ '--progress': percent + '%' }}
            >
                <strong>{percent}%</strong>
            </div>
            <div>
                <h3>Din fremgang</h3>
                <p>{count} af {total} spørgsmål besvaret</p>
                <Link className="primary" to="/subjects">Gå til emner →</Link>
                <ProgressStatus status={status} sync={sync} />
            </div>
        </div>
    );
}
