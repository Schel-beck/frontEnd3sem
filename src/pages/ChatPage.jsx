import ProgressStatus from '../ProgressStatus';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { request } from '../api';
import { useProgress } from '../useProgress';
import { getFeedback } from '../chat';
import styles from './ChatPage.module.css';

export default function ChatPage() {
    const { questionId } = useParams();
    const { state } = useLocation();

    return (
        <section className={styles.chat}>
            <Link
                to={state?.subjectId ? `/subjects?emne=${state.subjectId}` : '/subjects'}
                state={{ search: state?.search }}
            >
                ← Tilbage til emner
            </Link>
            <h2>{state?.subject || 'AI-chat'}</h2>
            <QuestionChat
                key={questionId}
                questionId={questionId}
                initialQuestion={state?.question}
            />
        </section>
    );
}

function QuestionChat({ questionId, initialQuestion }) {
    const [question, setQuestion] = useState(initialQuestion);
    const [failed, setFailed] = useState(false);

    // Ved et direkte link har vi kun spørgsmålets id.
    useEffect(() => {
        if (initialQuestion) return;

        const controller = new AbortController();

        async function loadQuestion() {
            try {
                const data = await request('/questions/' + encodeURIComponent(questionId), {
                    signal: controller.signal
                });

                if (data?.name) setQuestion(data.name);
                else setFailed(true);
            } catch (error) {
                if (error.name !== 'AbortError') setFailed(true);
            }
        }

        loadQuestion();
        return () => controller.abort();
    }, [questionId, initialQuestion]);

    if (failed) return <p role="alert">Spørgsmålet kunne ikke hentes. Vælg et emne igen.</p>;
    if (!question) return <p>Henter spørgsmål…</p>;

    return <Conversation question={question} questionId={questionId} />;
}

function Conversation({ question, questionId }) {
    const { answered, markAnswered, status, sync } = useProgress();
    const [messages, setMessages] = useState([{ role: 'model', text: question }]);
    const [answer, setAnswer] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const history = useRef(null);

    useEffect(() => {
        history.current.scrollTop = history.current.scrollHeight;
    }, [messages, busy]);

    async function sendAnswer(event) {
        event.preventDefault();
        if (busy || !answer.trim()) return;

        const conversation = [...messages, { role: 'user', text: answer.trim() }];
        setMessages(conversation);
        setError('');
        setBusy(true);
        setAnswer('');

        try {
            const reply = await getFeedback(conversation);
            setMessages([...conversation, { role: 'model', text: reply }]);

            markAnswered(questionId);
        } catch {
            setMessages(messages);
            setAnswer(answer);
            setError('AI’en kunne ikke svare. Prøv at sende dit svar igen.');
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            {answered.has(Number(questionId)) && (
                <p className={styles.answered} role="status">✓ Besvaret</p>
            )}
            <ProgressStatus status={status} sync={sync} />
            <div className={styles.history} role="log" aria-label="Samtale" ref={history}>
                {messages.map(({ role, text }, index) => (
                    <div className={styles[role]} key={index}>
                        <strong>{role === 'model' ? 'AI-underviser' : 'Dig'}</strong>
                        <p>{text}</p>
                    </div>
                ))}
                {busy && <span>AI’en skriver…</span>}
            </div>

            {error && <p role="alert">{error}</p>}

            <form onSubmit={sendAnswer}>
                <label htmlFor="answer">Dit svar</label>
                <textarea
                    id="answer"
                    rows={3}
                    placeholder="Skriv dit svar, eller bed om et hint…"
                    value={answer}
                    onChange={event => setAnswer(event.target.value)}
                    readOnly={busy}
                    onKeyDown={event => {
                        if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                            event.preventDefault();
                            event.currentTarget.form.requestSubmit();
                        }
                    }}
                />
                <button disabled={busy || !answer.trim()} type="submit">
                    {busy ? 'Sender…' : 'Send svar'}
                </button>
            </form>
        </>
    );
}
