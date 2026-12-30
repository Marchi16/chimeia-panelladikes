
const { Miniflare } = require('miniflare');
const { readFileSync, readdirSync } = require('node:fs');
const assert = require('node:assert/strict');

// Έλεγχος κάλυψης θεμάτων Πανελλαδικών
const solutions = require('node:vm').runInNewContext(
    readFileSync('solutions.js', 'utf8') + ';solutions'
);

for (const year of [2021, 2022, 2023, 2024, 2025, 2026]) {
    for (const section of ['Α', 'Β', 'Γ', 'Δ']) {

        const rows = solutions[year].sections[section];

        assert.ok(
            rows.length &&
            rows.every(([id, text]) =>
                id.startsWith(section) && text.trim()
            )
        );
    }
}

console.log('PASS: Exam coverage');

// Εικονικοί λογαριασμοί
const users = {
    owner: '00000000-0000-4000-8000-000000000001',
    student: '00000000-0000-4000-8000-000000000002',
    other: '00000000-0000-4000-8000-000000000003'
};

// Προσωρινό περιβάλλον δοκιμών
const mf = new Miniflare({

    modules: true,

    scriptPath: 'dist/server/index.js',

    compatibilityDate: '2026-08-06',

    d1Databases: ['DB'],

    bindings: {
        SUPABASE_URL: 'https://supabase.test',
        SUPABASE_PUBLISHABLE_KEY: 'test-key',
        SITE_OWNER_ID: users.owner
    },

    // Εικονικό Supabase Authentication
    outboundService: async request => {

        const url = new URL(request.url);

        if (
            url.origin !== 'https://supabase.test' ||
            url.pathname !== '/auth/v1/user'
        ) {
            return new Response(null, { status: 404 });
        }

        const authorization =
            request.headers.get('authorization');

        const token = authorization?.replace(
            /^Bearer /, ''
        );

        if (!token || !Object.hasOwn(users, token)) {
            return new Response(null, { status: 401 });
        }

        return Response.json({
            id: users[token],
            email: token + '@example.test',
            email_confirmed_at: '2026-01-01T00:00:00Z'
        });
    }
});

async function run() {

    const db = await mf.getD1Database('DB');

    // Δημιουργία προσωρινών πινάκων
    for (const name of readdirSync('drizzle')
        .filter(n => n.endsWith('.sql'))
        .sort()) {

        const source = readFileSync(
            'drizzle/' + name,
            'utf8'
        );

        for (const sql of source.split(
            '--> statement-breakpoint'
        )) {
            if (sql.trim()) {
                await db.prepare(sql.trim()).run();
            }
        }
    }

    const origin = 'http://localhost';

    function api(name, route = 'init', body, extra = {}) {

        const headers = name
            ? { Authorization: 'Bearer ' + name }
            : {};

        const args = body !== undefined
            ? {
                method: 'POST',
                headers: {
                    ...headers,
                    'x-student': users[name] || '',
                    'content-type': 'application/json',
                    origin,
                    ...extra
                },
                body: JSON.stringify(body)
            }
            : {
                headers: {
                    ...headers,
                    ...extra
                }
            };

        return mf.dispatchFetch(
            origin + '/api/' + route,
            args
        );
    }

    // TEST 1: Ανώνυμος επισκέπτης
    const anonymous = await (await api('')).json();

    assert.equal(anonymous.auth, false);
    assert.equal(anonymous.admin, false);

    console.log('PASS: Anonymous access');

    // TEST 2: Μη έγκυρο token
    const invalid = await (
        await api('invalid-token')
    ).json();

    assert.equal(invalid.auth, false);

    console.log('PASS: Invalid token');

    // TEST 3: Πλαστές κεφαλίδες ταυτότητας
    const spoofed = await (
        await api('', 'init', undefined, {
            'oai-authenticated-user-id': users.owner,
            'oai-authenticated-user-email':
                'owner@example.test'
        })
    ).json();

    assert.equal(spoofed.auth, false);
    assert.equal(spoofed.admin, false);

    console.log('PASS: Spoofed identity rejected');

    // TEST 4: Δικαιώματα διαχειριστή
    const post = {
        kind: 'notes',
        chapter: 2,
        id: null,
        fields: ['Test', 'Example']
    };

    assert.equal(
        (await api('', 'admin', post)).status,
        401
    );

    assert.equal(
        (await api('student', 'admin', post)).status,
        403
    );

    assert.equal(
        (await api('owner', 'admin', post)).status,
        200
    );

    console.log('PASS: Admin permissions');

    // TEST 5: Δημοσίευση υλικού
    const publicData = await (await api('')).json();

    assert.equal(publicData.lessons.length, 1);

    console.log('PASS: Content publishing');

    // TEST 6: Αποθήκευση προόδου
    assert.equal(
        (await api('student', 'progress', {
            item: '2-3',
            kind: 'correct',
            value: true
        })).status,
        200
    );

    assert.equal(
        (await api('student', 'progress', {
            item: '2-3',
            kind: 'saved',
            value: true
        })).status,
        200
    );

    console.log('PASS: Progress and bookmarks');

    // TEST 7: Αποθήκευση προφίλ
    assert.equal(
        (await api('student', 'profile', {
            nickname: 'Student',
            avatar: 2,
            color: 1,
            accessory: 3
        })).status,
        200
    );

    console.log('PASS: Profile storage');

    // TEST 8: Απομόνωση λογαριασμών
    const a = await (await api('student')).json();
    const b = await (await api('other')).json();

    assert.equal(a.progress[0].correct, 1);
    assert.equal(a.progress[0].saved, 1);
    assert.equal(a.profile.nickname, 'Student');

    assert.equal(b.profile, null);
    assert.equal(b.progress.length, 0);

    console.log('PASS: User isolation');

    // TEST 9: Πλαστό X-Student
    assert.equal(
        (await api('student', 'progress', {
            item: '2-3',
            kind: 'correct',
            value: true
        }, {
            'x-student': users.other
        })).status,
        403
    );

    console.log('PASS: Account mismatch rejected');

    // TEST 10: Μη έγκυρο JSON αντικείμενο
    assert.equal(
        (await api('student', 'profile', [])).status,
        400
    );

    console.log('PASS: Invalid payload rejected');

    // TEST 11: Μη έγκυρη εισαγωγή προόδου
    assert.equal(
        (await api('student', 'import', {
            rows: [null]
        })).status,
        400
    );

    console.log('PASS: Invalid import rejected');

    // TEST 12: Υπερβολικά μεγάλο αίτημα
    assert.equal(
        (await api('student', 'profile', {
            nickname: 'a'.repeat(50000)
        })).status,
        413
    );

    console.log('PASS: Request size limit');

    // TEST 13: Διαγραφή προσωπικών δεδομένων
    assert.equal(
        (await api('student', 'erase', {
            confirm: true
        })).status,
        200
    );

    const erased = await (
        await api('student')
    ).json();

    assert.equal(erased.progress.length, 0);
    assert.equal(erased.profile, null);

    console.log('PASS: Personal data deletion');

    console.log('\nALL TESTS PASSED');
}

run()
    .catch(error => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => mf.dispose());
