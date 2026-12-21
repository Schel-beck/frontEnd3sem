import { useState, useEffect } from 'react';
import { useLocation } from 'react-router';
import ProgressStatus from '../ProgressStatus';
import SubjectSearch from './SubjectSearch';
import SubjectList from './SubjectList';
import { useProgress } from '../useProgress';
import { useAuth } from '../auth/useAuth';
import { request } from '../api';

export default function SubjectsPage() {
    const { state } = useLocation();
    const [search, setSearch] = useState(state?.search ?? '');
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

    // Søgefelt og liste deler samme state gennem deres fælles parent.
    const query = search.trim().toLocaleLowerCase('da');
    const filteredSubjects = subjects.filter(subject =>
        subject.name.toLocaleLowerCase('da').includes(query)
    );

    return (
        <section>
            <h2>Alle emner</h2>
            <p>Åbn et emne, og vælg et spørgsmål for at starte en samtale.</p>

            {status?.failed && <ProgressStatus status={status} sync={sync} />}
            {loading && <p>Indlæser emner...</p>}
            {error && <p role="alert">{error}</p>}

            {!loading && !error && subjects.length === 0 && (
                <p>Der er ingen emner endnu.</p>
            )}

            {!loading && !error && subjects.length > 0 && (
                <>
                    <SubjectSearch search={search} onSearch={setSearch} />
                    <p role="status">{filteredSubjects.length} af {subjects.length} emner</p>
                    <SubjectList
                        subjects={filteredSubjects}
                        answered={isAuthenticated ? answered : null}
                        search={search}
                    />
                </>
            )}
        </section>
    );
}
