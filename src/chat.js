import { request } from './api';

const instructions = [
    'Du er en Java-underviser. Hjælp eleven på dansk med det valgte spørgsmål.',
    'Giv kort, konkret feedback på elevens svar.',
    'Giv et hint og stil ét opfølgende spørgsmål, hvis eleven har brug for hjælp.',
    'Når svaret er korrekt, så forklar kort hvorfor. Skift ikke til et nyt emne.'
].join(' ');

export async function getFeedback(messages) {
    // Backend forventer en liste med rollerne user og model.
    const contents = [ { role: 'user', text: instructions }, ...messages ].map(
        ({ role, text }) => ({
            role,
            parts: [{ text }]
        })
    );

    const data = await request('/chat', {
        method: 'POST',
        body: JSON.stringify({ contents })
    });

    if (typeof data.reply !== 'string' || !data.reply.trim()) {
        throw new Error('Tomt svar fra AI');
    }

    return data.reply.trim();
}
