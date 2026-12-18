import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { request } from '../api';
import { useAuth } from '../auth/useAuth';
import { getProgress, useProgress } from '../useProgress';
import styles from './HomePage.module.css';

export default function HomePage() {
    const { user } = useAuth();

    if (!user) {
        return (
            <section>
                <h2>Velkommen til forsiden</h2>
                <p><Link to="/login">Log ind</Link> for at følge din fremgang.</p>
            </section>
        );
    }

    return (
        <section>
            <h2>Hej, {user.username}</h2>
            <ProgressCard />
        </section>
    );
}

function ProgressCard() {
    const { answered } = useProgress();
    const [questions, setQuestions] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        async function loadQuestions() {
            try {
                const subjects = await request('/subjects', { signal: controller.signal });
                setQuestions(subjects.flatMap(subject => subject.questions ?? []));
            } catch (error) {
                if (error.name !== 'AbortError') setFailed(true);
            }
        }

        loadQuestions();
        return () => controller.abort();
    }, []);

    if (failed) return <p role="alert">Kunne ikke hente din fremgang. Prøv at genindlæse siden.</p>;
    if (!questions) return <p>Henter din fremgang…</p>;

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
                <Link to="/subjects">Gå til emner →</Link>
                <small>Din fremgang gemmes i denne browser.</small>
            </div>
        </div>
    );
}
