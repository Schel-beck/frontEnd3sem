import { useState, useEffect } from 'react';
import { request } from '../api';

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
                    <ul>
                        {subjects.map(subject => (
                            <li key={subject.id}>{subject.name}</li>
                        ))}
                    </ul>
                )
            )}
        </div>
    );
}
