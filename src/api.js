const BASE_URL = '/api';

export async function request(path, options = {}) {
    const response = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        }
    });

    if (!response.ok) {
        const message = await response.text();

        console.error('API-fejl:', response.status, message);

        const error = new Error(
            `Serveren svarede med fejl ${response.status}: ${message}`
        );

        error.status = response.status;
        throw error;
    }

    return response.json();
}
