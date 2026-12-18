import { useState, useEffect } from 'react';
import { request } from '../api';

function SubjectItem({ subject }) {
    const questions = subject.questions ?? [];

    return (
        <details style={{ background: 'var(--card-bg)', borderRadius: 6 }}>
            <summary style={{ cursor: 'pointer', padding: '0.9rem 1rem', fontWeight: 600 }}>
                {subject.name}
            </summary>
            {questions.length === 0 ? (
                <p style={{ margin: 0, padding: '0 1rem 1rem' }}>
                    Der er ingen spørgsmål til dette emne endnu.
                </p>
            ) : (
                <ol style={{ margin: 0, padding: '0 1rem 1rem 3rem', lineHeight: 1.6 }}>
                    {questions.map(question => (
                        <li key={question.id}>{question.name}</li>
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
                    <div style={{ display: 'grid', gap: '0.5rem', overflowWrap: 'anywhere' }}>
                        {subjects.map(subject => (
                            <SubjectItem key={subject.id} subject={subject} />
                        ))}
                    </div>
                )
            )}
        </div>
    );
}
