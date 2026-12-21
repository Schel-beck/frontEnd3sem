import { Link, useSearchParams } from 'react-router';
import { getProgress } from '../useProgress';
import styles from './SubjectsPage.module.css';

export default function SubjectList({ subjects, answered, search }) {
    const [params] = useSearchParams();

    if (subjects.length === 0) {
        return <p>Ingen emner matcher din søgning. Prøv et andet ord.</p>;
    }

    return (
        <div className={styles.list}>
            {subjects.map(subject => (
                <SubjectItem
                    key={subject.id}
                    subject={subject}
                    selected={params.get('emne') === String(subject.id)}
                    answered={answered}
                    search={search}
                />
            ))}
        </div>
    );
}

function SubjectItem({ subject, answered, selected, search }) {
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
                                to={`chat/${question.id}`}
                                state={{
                                    question: question.name,
                                    subject: subject.name,
                                    subjectId: subject.id,
                                    search
                                }}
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
