import { useMemo, useSyncExternalStore } from 'react';
import { useAuth } from './auth/useAuth';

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
        return key ? localStorage.getItem(key) : null;
    } catch {
        return null;
    }
}

function parseIds(value) {
    try {
        const ids = JSON.parse(value);
        return new Set(Array.isArray(ids) ? ids : []);
    } catch {
        return new Set();
    }
}

export function useProgress() {
    const { user } = useAuth();
    const key = user ? 'answered:' + user.username : null;
    const saved = useSyncExternalStore(subscribe, () => readProgress(key));
    const answered = useMemo(() => parseIds(saved), [saved]);

    function markAnswered(questionId) {
        if (!key) return true;

        // Læs den nyeste liste, hvis der er åbent i flere faner.
        const ids = parseIds(readProgress(key));
        ids.add(Number(questionId));

        try {
            localStorage.setItem(key, JSON.stringify([...ids]));
            window.dispatchEvent(new Event(changeEvent));
            return true;
        } catch {
            return false;
        }
    }

    return { answered, markAnswered };
}

export function getProgress(questions, answered) {
    const ids = new Set(questions.map(question => question.id));
    const count = [...ids].filter(id => answered.has(id)).length;
    const total = ids.size;
    const percent = total ? Math.round(count / total * 100) : 0;

    return { count, total, percent };
}
