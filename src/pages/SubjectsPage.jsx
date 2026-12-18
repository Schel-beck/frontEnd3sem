import ProgressStatus from '../ProgressStatus';
import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import styles from './SubjectsPage.module.css';
import { getProgress, useProgress } from '../useProgress';
import { useAuth } from '../auth/useAuth';
import { request } from '../api';

function SubjectItem({ subject, answered, selected }) {
    const questions = subject.questions ?? [];
    const { count, total } = getProgress(questions, answered ?? new Set());

    return (
        <details className={styles.subject} open={selected}>
            <summary>
                {subject.name}
                {answered && <span className={styles.count}>{count} af {total} besvaret</span>}
            </summary>
            {questions.length === 0 ? (
                <p>
                    Der er ingen spørgsmål til dette emne endnu.
                </p>
            ) : (
                <ol>
                    {questions.map(question => (
                        <li key={question.id}>
                            <Link
                                to={`/chat/${question.id}`}
                                state={{ question: question.name, subject: subject.name }}
                            >
                                {question.name}
                                {answered?.has(question.id) && (
                                    <span className={styles.answered}>✓ Besvaret</span>
                                )}
                            </Link>
                        </li>
                    ))}
                </ol>
            )}
        </details>
    );
}

export default function SubjectsPage() {
    const [params] = useSearchParams();
    const { isAuthenticated } = useAuth();
    const { answered, status, sync } = useProgress();
    const [subjects, setSubjects] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadSubjects() {
            try {
                const data = await request('/subjects');
                setSubjects(data);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        loadSubjects();
    }, []);

    return (
        <div className={styles.page}>
            <h2>Alle emner</h2>
            <p>Åbn et emne, og vælg et spørgsmål for at starte en samtale.</p>

            {status?.failed && <ProgressStatus status={status} sync={sync} />}
            {loading && <p>Indlæser emner...</p>}
            {error && <p>{error}</p>}

            {!loading && !error && (
                subjects.length === 0 ? (
                    <p>Der er ingen emner endnu.</p>
                ) : (
                    <div className={styles.list}>
                        {subjects.map(subject => (
                            <SubjectItem
                                key={subject.id}
                                subject={subject}
                                selected={params.get('emne') === String(subject.id)}
                                answered={isAuthenticated ? answered : null}
                            />
                        ))}
                    </div>
                )
            )}
        </div>
    );
}
