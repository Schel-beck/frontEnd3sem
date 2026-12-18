import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useAuth } from './auth/useAuth';
import { request } from './api';

const memory = new Map();
const changeEvent = 'progress-updated';

function subscribe(notify) {
    window.addEventListener(changeEvent, notify);
    window.addEventListener('storage', notify);

    return () => {
        window.removeEventListener(changeEvent, notify);
        window.removeEventListener('storage', notify);
    };
}

function readProgress(key) {
    try {
        return key ? memory.get(key) ?? localStorage.getItem(key) : null;
    } catch {
        return null;
    }
}

function parseIds(value) {
    try {
        const ids = JSON.parse(value);
        return new Set(Array.isArray(ids) ? ids.filter(id => Number.isInteger(id) && id > 0) : []);
    } catch {
        return new Set();
    }
}

// Keep the existing browser data for migration and offline retries.
function mergeProgress(key, incoming) {
    const ids = parseIds(readProgress(key));
    for (const id of incoming) ids.add(id);

    const value = JSON.stringify([...ids]);
    try {
        localStorage.setItem(key, value);
        memory.delete(key);
    } catch {
        memory.set(key, value);
    }
    window.dispatchEvent(new Event(changeEvent));
    return ids;
}

export function useProgress() {
    const { user, token } = useAuth();
    const key = user ? 'answered:' + user.username : null;
    const saved = useSyncExternalStore(subscribe, () => readProgress(key));
    const answered = useMemo(() => parseIds(saved), [saved]);
    const [status, setStatus] = useState(null);
    const latest = useRef(0);

    const sync = useCallback(async () => {
        if (!key || !token) return;

        const sequence = ++latest.current;
        const questionIds = [...parseIds(readProgress(key))];
        setStatus({ key, message: 'Synkroniserer fremgang…' });

        try {
            const result = await request('/auth/progress', {
                method: 'POST',
                headers: { Authorization: 'Bearer ' + token },
                body: JSON.stringify({ questionIds })
            });
            if (!Array.isArray(result?.questionIds)) throw new Error('Invalid progress');

            mergeProgress(key, result.questionIds);
            if (sequence === latest.current) {
                setStatus({ key, message: 'Fremgang synkroniseret med din konto.' });
            }
        } catch (error) {
            if (sequence !== latest.current) return;
            let message = 'Ikke synkroniseret. Din fremgang er kun gemt i denne browser.';
            if (memory.has(key)) message = 'Kunne ikke gemme din fremgang. Hold siden åben.';
            if (error.status === 401) message = 'Log ind igen for at synkronisere din fremgang.';
            setStatus({ key, message, failed: true });
        }
    }, [key, token]);

    useEffect(() => {
        if (!key) return;
        const refresh = () => sync();
        refresh();
        window.addEventListener('focus', refresh);
        window.addEventListener('online', refresh);
        return () => {
            latest.current++;
            window.removeEventListener('focus', refresh);
            window.removeEventListener('online', refresh);
        };
    }, [key, sync]);

    function markAnswered(questionId) {
        if (!key) return;
        mergeProgress(key, [Number(questionId)]);
        sync();
    }

    return {
        answered,
        markAnswered,
        sync,
        status: status?.key === key ? status : null
    };
}

export function getProgress(questions, answered) {
    const ids = new Set(questions.map(question => question.id));
    const count = [...ids].filter(id => answered.has(id)).length;
    const total = ids.size;
    const percent = total ? Math.round(count / total * 100) : 0;

    return { count, total, percent };
}
