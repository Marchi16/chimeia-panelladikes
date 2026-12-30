
import {
    readFileSync as read,
    writeFileSync as write,
    mkdirSync,
    cpSync
} from 'node:fs';

import { execFileSync } from 'node:child_process';
import { buildSync } from 'esbuild';

// Δημιουργία φακέλων build
mkdirSync('dist/server', { recursive: true });

// Δημιουργία του authentication bundle
buildSync({
    entryPoints: ['auth.js'],
    bundle: true,
    platform: 'browser',
    format: 'iife',
    minify: true,
    outfile: 'dist/auth.bundle.js'
});

// Τύποι αρχείων
const types = {
    html: 'text/html; charset=utf-8',
    js: 'text/javascript; charset=utf-8',
    css: 'text/css; charset=utf-8',
    woff2: 'font/woff2',
    svg: 'image/svg+xml',
    txt: 'text/plain; charset=utf-8'
};

const assets = {};

// Αρχεία της ιστοσελίδας
const assetNames = [
    'account.js',
    'admin.js',
    'app.js',
    'content.js',
    'el.woff2',
    'icons.js',
    'index.html',
    'Inter-LICENSE.txt',
    'lab.svg',
    'latin.woff2',
    'logo.svg',
    'solutions.js',
    'style.css',
    'theme.js'
];

// Προετοιμασία των αρχείων
for (const name of assetNames) {

    const ext = name.split('.').pop();

    if (!types[ext]) {
        throw Error('Unknown asset ' + name);
    }

    if (ext === 'js') {
        execFileSync(process.execPath, ['--check', name]);
    }

    assets['/' + name] = [
        types[ext],
        read(name, 'base64')
    ];
}

// Προσθήκη του Supabase authentication
assets['/auth.bundle.js'] = [
    types.js,
    read('dist/auth.bundle.js', 'base64')
];

// Αντιγραφή των SQL migrations
cpSync('drizzle', 'dist/drizzle', {
    recursive: true
});

// Έλεγχος του backend
execFileSync(process.execPath, [
    '--check',
    'server.mjs'
]);

// Δημιουργία του τελικού Worker
write(
    'dist/server/index.js',
    'const files = ' +
    JSON.stringify(assets) +
    ';\n' +
    read('server.mjs', 'utf8')
);

console.log(
    'Worker built',
    Object.keys(assets).length,
    'assets'
);
