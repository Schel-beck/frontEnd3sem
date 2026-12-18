import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import styles from './SubjectsPage.module.css';
import { request } from '../api';

function SubjectItem({ subject }) {
    const questions = subject.questions ?? [];

    return (
        <details className={styles.subject}>
            <summary>
                {subject.name}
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
                            </Link>
                        </li>
                    ))}
                </ol>
            )}
        </details>
    );
}

export default function SubjectsPage() {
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
        <div>
            <h2>Alle emner</h2>

            {loading && <p>Indlæser emner...</p>}
            {error && <p>{error}</p>}

            {!loading && !error && (
                subjects.length === 0 ? (
                    <p>Der er ingen emner endnu.</p>
                ) : (
                    <div className={styles.list}>
                        {subjects.map(subject => (
                            <SubjectItem key={subject.id} subject={subject} />
                        ))}
                    </div>
                )
            )}
        </div>
    );
}
