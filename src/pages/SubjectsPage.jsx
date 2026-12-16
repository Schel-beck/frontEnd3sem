import { useState, useEffect } from 'react';
import { request } from '../api';

export default function SubjectsPage() {
    const [subjects, setSubjects] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        async function loadSubjects() {
            try {
                const data = await request('/subjects');
                setSubjects(data);
            } catch (error) {
                setError(error.message);
            }
        }

        loadSubjects();
    }, []);

    return (
        <div>
            <h2>Mine emner</h2>

            {error && <p>{error}</p>}

            <pre>
                {JSON.stringify(subjects, null, 2)}
            </pre>
        </div>
    );
}