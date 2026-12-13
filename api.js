
const API_URL = 'https://bingsu-api.facebook123-fx.workers.dev/';

async function rpc(name, ...args) {
    let response;

    if (name === 'publicMenu') {
        response = await fetch(
            API_URL + '?action=menu',
            {
                method: 'GET',
                credentials: 'omit',
                redirect: 'follow'
            }
        );
    } else {
        response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain;charset=UTF-8'
            },
            body: JSON.stringify({ action: name, args }),
            credentials: 'omit',
            redirect: 'follow'
        });
    }

    if (!response.ok) {
        throw new Error('HTTP ' + response.status);
    }

    const result = await response.json();

    if (result.ok === false) {
        throw new Error(result.error || 'API error');
    }

    return result.data ?? result;
}
