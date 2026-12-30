const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const user={auth:false,admin:false,lessons:[]};
let profile={nickname:'',avatar:0,color:0,accessory:0};
const palette=['#dcd3ff','#aaeadd','#ffdbb0','#bedaff','#ffc9db','#ffed99'];
const faces=['Αλεπού','Γάτα','Αρκουδάκι','Βάτραχος','Κουνέλι','Πάντα'];
function portrait(p){
 const ink='#282145',a=p.avatar;
 const coat=['#f69e53','#baa1f6','#bc865d','#77cf86','#fffcf5','#fffcf5'][a];
 const ear=a===4?'<ellipse cx="36" cy="31" rx="8" ry="22" transform="rotate(-13 36 31)"/><ellipse cx="64" cy="31" rx="8" ry="22" transform="rotate(13 64 31)"/>':
 a===0||a===1?'<path d="M22 51 20 21 43 33H57L80 21 78 51Z"/>':
 '<circle cx="29" cy="36" r="13"/><circle cx="71" cy="36" r="13"/>';
 const gear=['','<g stroke-width="3" fill="#ffffff50"><circle cx="36" cy="54" r="12"/><circle cx="64" cy="54" r="12"/><path d="M48 54h4M24 52l-5-2m57 2 5-2"/></g>','<path fill="#ffcc47" d="M34 34 29 16 43 24 50 11 57 24 71 16 66 34Z"/>','<path fill="#ed6388" d="M50 82Q25 65 34 91L50 84Q75 98 66 74Z"/><circle fill="#ffc456" cx="50" cy="82" r="5"/>'][p.accessory];
 return `<svg viewBox="0 0 100 100" class="portrait" role="img" aria-label="Avatar · ${faces[a]}"><circle cx="50" cy="50" r="50" fill="${palette[p.color]}"/><g stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"><g fill="${a===5?ink:coat}">${ear}</g><rect x="18" y="30" width="64" height="52" rx="26" fill="${coat}"/>${a===5?'<g fill="#615b76"><ellipse cx="36" cy="53" rx="9" ry="11"/><ellipse cx="64" cy="53" rx="9" ry="11"/></g>':''}<g stroke="none"><ellipse cx="50" cy="67" rx="17" ry="10" fill="#fff3dd"/><g fill="#fb909c"><ellipse cx="28" cy="62" rx="5" ry="3"/><ellipse cx="72" cy="62" rx="5" ry="3"/></g></g><g fill="${ink}"><ellipse cx="36" cy="53" rx="2" ry="4"/><ellipse cx="64" cy="53" rx="2" ry="4"/><path d="M47 61h6l-3 3Z"/></g><path fill="none" stroke-linecap="round" d="M42 67q4 5 8 0 4 5 8 0"/>${gear}</g></svg>`
}


// Σελίδα δημιουργίας νέου κωδικού
function resetPasswordPage() {

    return `
    <div class="reading panel welcome">

        ${portrait({avatar:1,color:0,accessory:1})}

        <h1>Δημιουργία νέου κωδικού</h1>

        <p>Επίλεξε έναν νέο κωδικό πρόσβασης
        για τον λογαριασμό σου στη Χημεία+.</p>

        <form id="newPasswordForm" class="form">

            <label>
                Νέος κωδικός
                <input type="password"
                       name="password"
                       autocomplete="new-password"
                       minlength="8"
                       required>
            </label>

            <label>
                Επιβεβαίωση νέου κωδικού
                <input type="password"
                       name="confirmPassword"
                       autocomplete="new-password"
                       minlength="8"
                       required>
            </label>

            <button type="submit" class="btn primary">
                Αποθήκευση νέου κωδικού
            </button>

        </form>

        <p id="resetMessage"
           role="status"
           aria-live="polite"></p>

        <a href="#profile">Επιστροφή στο προφίλ</a>

    </div>`;
}

function signIn() {

    return `
    <div class="reading panel welcome auth-card">

        ${portrait({avatar:1,color:0,accessory:1})}

        <h1>Χημεία+</h1>

        <p class="auth-subtitle">
            Ο δικός σου χώρος μελέτης.
        </p>

        <div class="auth-tabs">

            <button type="button"
                    class="auth-tab"
                    data-auth-view="login"
                    aria-pressed="true">
                Σύνδεση
            </button>

            <button type="button"
                    class="auth-tab"
                    data-auth-view="register"
                    aria-pressed="false">
                Εγγραφή
            </button>

        </div>

        <form id="loginForm" class="form">

            <h2>Καλώς ήρθες ξανά!</h2>

            <label>
                Email
                <input type="email"
                       name="email"
                       autocomplete="email"
                       placeholder="example@email.gr"
                       required>
            </label>

            <label>
                Κωδικός πρόσβασης
                <input type="password"
                       name="password"
                       autocomplete="current-password"
                       placeholder="Ο κωδικός σου"
                       minlength="8"
                       required>
            </label>

            <button type="button"
                    class="auth-link auth-forgot"
                    data-auth-view="reset">
                Ξέχασες τον κωδικό σου;
            </button>

            <button type="submit" class="btn primary">
                Σύνδεση
            </button>

        </form>

        <div id="googleAuthSection">

    <div class="auth-divider">
        <span>ή</span>
    </div>

    <button type="button"
            id="googleLoginButton"
            class="google-btn">

        <svg viewBox="0 0 48 48"
             width="22"
             height="22"
             aria-hidden="true">

            <path fill="#4285F4"
                d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15z"/>

            <path fill="#34A853"
                d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44z"/>

            <path fill="#FBBC05"
                d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8z"/>

            <path fill="#EA4335"
                d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8A19.2 19.2 0 0 0 24 4 20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12z"/>

        </svg>

        Συνέχεια με Google

    </button>

</div>

        <form id="registerForm" class="form" hidden>

            <h2>Δημιούργησε λογαριασμό</h2>

            <label>
                Email
                <input type="email"
                       name="email"
                       autocomplete="email"
                       placeholder="example@email.gr"
                       required>
            </label>

            <label>
                Κωδικός πρόσβασης
                <input type="password"
                       name="password"
                       autocomplete="new-password"
                       placeholder="Τουλάχιστον 8 χαρακτήρες"
                       minlength="8"
                       required>
            </label>

            <label>
                Επιβεβαίωση κωδικού
                <input type="password"
                       name="confirmPassword"
                       autocomplete="new-password"
                       placeholder="Επανάλαβε τον κωδικό"
                       minlength="8"
                       required>
            </label>

            <button type="submit" class="btn primary">
                Δημιουργία λογαριασμού
            </button>

        </form>

        <form id="resetRequestForm" class="form" hidden>

            <h2>Επαναφορά κωδικού</h2>

            <p>
                Θα σου στείλουμε έναν σύνδεσμο
                για να δημιουργήσεις νέο κωδικό.
            </p>

            <label>
                Email
                <input type="email"
                       name="email"
                       autocomplete="email"
                       placeholder="example@email.gr"
                       required>
            </label>

            <button type="submit" class="btn primary">
                Αποστολή συνδέσμου
            </button>

            <button type="button"
                    class="auth-link"
                    data-auth-view="login">
                ← Επιστροφή στη σύνδεση
            </button>

        </form>

        <p id="authMessage"
           role="status"
           aria-live="polite"></p>

        <div class="auth-footer">
            <a href="#about">
                Πώς αποθηκεύονται τα στοιχεία μου;
            </a>
        </div>

    </div>`;
}


const oldProgress=()=>{const prev=read()||{};return [...new Set([...Object.keys(prev.answers||{}),...(prev.saved||[])])].filter(k=>all.includes(k)||/^c[0-8]$/.test(k)).map(k=>[k,prev.answers?.[k]??null,prev.saved?.includes(k)||false])};

function account() {

    const picker = (key, caption, list) => `
        <fieldset>
            <legend>${caption}</legend>
            <div class="tiles">
                ${list.map((label, i) => `
                    <label class="tile">
                        <input type="radio"
                               name="${key}"
                               value="${i}"
                               aria-label="${label}"
                               ${profile[key] === i ? 'checked' : ''}>
                        <span>
                            ${key === 'avatar'
                                ? portrait({...profile, avatar: i, accessory: 0})
                                : key === 'color'
                                    ? '<i style="background:' + palette[i] + '"></i>'
                                    : label}
                        </span>
                    </label>
                `).join('')}
            </div>
        </fieldset>`;

    return `
        <div class="reading">

            ${path([['', 'Προφίλ']])}

            <div class="line">
                <h1>Το προφίλ μου</h1>

                <button type="button"
                        id="logoutButton"
                        class="btn secondary">
                    Αποσύνδεση
                </button>
            </div>

            <div class="actions">
                ${btn('progress', 'Η πρόοδός μου', 'chart', 'secondary')}
                ${user.admin
                    ? btn('admin', 'Διαχείριση υλικού', 'pen')
                    : ''}
            </div>

            ${oldProgress().length ? `
                <section class="panel">
                    <h2>Παλιά πρόοδος στη συσκευή</h2>

                    <p>
                        Αν είναι δικές σου οι παλιές απαντήσεις και οι
                        σελιδοδείκτες, μπορείς να τους μεταφέρεις.
                        Οι απαντήσεις που έχεις ήδη στον λογαριασμό
                        σου διατηρούνται.
                    </p>

                    <button class="btn secondary" data-act="import">
                        Μεταφορά στον λογαριασμό
                    </button>
                </section>
            ` : ''}

            <form id="profileForm" class="panel form">

                <div class="identity">

                    <div id="preview">
                        ${portrait(profile)}
                    </div>

                    <label>
                        Ψευδώνυμο

                        <input type="text"
                               name="nickname"
                               value="${escapeText(profile.nickname)}"
                               placeholder="π.χ. Ήλιο"
                               required
                               maxlength="30"
                               autocomplete="off">

                        <small>
                            Διάλεξε ψευδώνυμο χωρίς προσωπικά στοιχεία.
                        </small>
                    </label>

                </div>

                ${picker('avatar', 'Διάλεξε avatar', faces)}

                ${picker('color', 'Χρώμα φόντου', [
                    'Λιλά',
                    'Μέντα',
                    'Ροδακινί',
                    'Γαλάζιο',
                    'Ροζ',
                    'Κίτρινο'
                ])}

                ${picker('accessory', 'Αξεσουάρ', [
                    'Κανένα',
                    'Γυαλιά',
                    'Κορώνα',
                    'Παπιγιόν'
                ])}

                <button class="btn primary">
                    Αποθήκευση προφίλ
                </button>

            </form>

            <details>
                <summary>Δεδομένα λογαριασμού</summary>

                <p>
                    Η διαγραφή αφαιρεί το προφίλ, τις απαντήσεις
                    και τους σελιδοδείκτες από τη Χημεία+.
                </p>

                <button class="btn secondary" data-act="erase">
                    Διαγραφή δεδομένων Χημεία+
                </button>
            </details>

        </div>`;
}

function avatarForm(form){
 const obj=Object.fromEntries(new FormData(form));
 return {nickname:obj.nickname.trim(),avatar:Number(obj.avatar),color:Number(obj.color),accessory:Number(obj.accessory)}
}
document.addEventListener('change',e=>{
 if(e.target.form?.id==='profileForm')$('#preview').innerHTML=portrait(avatarForm(e.target.form))
});

async function post(route, body) {

    const session = await window.Auth.getSession();

    if (!session?.access_token) {
        throw new Error('Απαιτείται σύνδεση.');
    }

    // Έλεγχος ότι δεν έχει αλλάξει ο λογαριασμός
    if (session.user.id !== user.account) {

        location.reload();

        throw new Error('Ο λογαριασμός έχει αλλάξει.');
    }

    const response = await fetch('/api/' + route, {
        method: 'POST',

        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
            'X-Student': user.account
        },

        body: JSON.stringify(body),

        keepalive: route === 'progress'
    });

    if (!response.ok) {
        throw new Error('Η αποθήκευση απέτυχε.');
    }

    return response.json();
}

function figure(entry){
 return entry?.image?`<img class="material" loading="lazy" src="/media/${entry.image}" alt="${escapeText(entry.alt)}">`:''
}
function noteText(note,level){
 return `<h${level}>${note[0]}</h${level}>${figure(note.meta)}<p class="multiline">${note[1]}</p>`
}
async function boot(){
 try{
    const token = await window.Auth.getAccessToken();
  const res=await fetch('/api/init', {
    cache: 'no-store',
    headers: token
        ? { 'Authorization': `Bearer ${token}` }
        : {}
})
  if(!res.ok)throw Error();
  Object.assign(user,await res.json());
  if(user.profile)profile=user.profile;
  for(const row of user.lessons){
   const f=row.fields.map(v=>typeof v==='string'?escapeText(v):v);
   f.meta=row;chapters[row.chapter][row.kind].push(f)
  }
  for(const {item,correct,saved} of user.progress||[]){
   if(saved)state.saved.push(item);
   if(correct!==null)state.answers[item]=Boolean(correct)
  }
 }catch{user.offline=true}
 const go=new URLSearchParams(location.search).get('go');
 if(go&&/^[\w./-]+$/.test(go))history.replaceState(null,'','/#'+go);
 initialize();
 if(user.offline)notify('Δεν φορτώθηκε ο λογαριασμός. Δοκίμασε ανανέωση.')
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});



// Εμφάνιση ή απόκρυψη της φόρμας εγγραφής
document.addEventListener('click', e => {

    if (e.target.id === 'showRegister') {

        const form = document.getElementById('registerForm');

        form.hidden = !form.hidden;
    }
});


// Διαχείριση σύνδεσης και εγγραφής
document.addEventListener('submit', async e => {

    const form = e.target;

    if (!['loginForm', 'registerForm'].includes(form.id)) {
        return;
    }

    e.preventDefault();

    const data = Object.fromEntries(new FormData(form));
    const message = document.getElementById('authMessage');
    const button = form.querySelector('button[type="submit"]');

    button.disabled = true;
    message.textContent = 'Παρακαλώ περιμένετε...';

    try {

        // Σύνδεση χρήστη
        if (form.id === 'loginForm') {

            await window.Auth.login(
                data.email.trim(),
                data.password
            );

            message.textContent = 'Επιτυχής σύνδεση!';

            location.reload();
        }

        // Εγγραφή νέου χρήστη
        else {

            if (data.password !== data.confirmPassword) {
                throw new Error('Οι κωδικοί δεν ταιριάζουν.');
            }

            const result = await window.Auth.register(
                data.email.trim(),
                data.password
            );

            if (result.session) {
                location.reload();
            } else {
                message.textContent =
                    'Έλεγξε το email σου για να επιβεβαιώσεις την εγγραφή.';
                form.reset();
            }
        }

    } catch (error) {

        message.textContent =
            error.message || 'Παρουσιάστηκε κάποιο σφάλμα.';

    } finally {

        button.disabled = false;
    }
});




// Αποσύνδεση από το Supabase
document.addEventListener('click', async e => {

    const button = e.target.closest('#logoutButton');

    if (!button) return;

    button.disabled = true;

    try {
        await window.Auth.logout();
        location.replace('/');
    } catch (error) {
        alert('Η αποσύνδεση απέτυχε. Δοκίμασε ξανά.');
        button.disabled = false;
    }
});


// Αποθήκευση προφίλ χρήστη
document.addEventListener('submit', async e => {

    const form = e.target;

    // Ελέγχουμε αν πρόκειται για τη φόρμα προφίλ
    if (form.id !== 'profileForm') {
        return;
    }

    // Αποτρέπουμε την αυτόματη ανανέωση της σελίδας
    e.preventDefault();

    // Συλλέγουμε τα νέα στοιχεία του προφίλ
    const newProfile = avatarForm(form);

    const button = form.querySelector('button.btn.primary');

    button.disabled = true;

    try {

        // Αποστολή των στοιχείων στον server
        await post('profile', newProfile);

        // Ενημέρωση του τοπικού προφίλ
        profile = newProfile;

        // Ανανέωση της εμφάνισης
        render(false);

        // Μήνυμα επιτυχίας
        notify('Το προφίλ αποθηκεύτηκε επιτυχώς.');

    } catch (error) {

        notify(error.message);

    } finally {

        button.disabled = false;

    }
});



// Εμφάνιση φόρμας επαναφοράς κωδικού
document.addEventListener('click', e => {

    if (e.target.id === 'showResetPassword') {

        const form =
            document.getElementById('resetRequestForm');

        form.hidden = !form.hidden;
    }
});


// Αποστολή email επαναφοράς
document.addEventListener('submit', async e => {

    const form = e.target;

    if (form.id !== 'resetRequestForm') {
        return;
    }

    e.preventDefault();

    const data = Object.fromEntries(new FormData(form));
    const message = document.getElementById('authMessage');
    const button = form.querySelector('button[type="submit"]');

    button.disabled = true;

    message.textContent = 'Παρακαλώ περιμένετε...';

    try {

        await window.Auth.resetPassword(data.email);

        message.textContent =
            'Αν υπάρχει λογαριασμός με αυτό το email, ' +
            'θα λάβεις σύνδεσμο επαναφοράς κωδικού.';

        form.reset();

    } catch (error) {

        message.textContent =
            'Η αποστολή απέτυχε. Δοκίμασε ξανά αργότερα.';

    } finally {

        button.disabled = false;
    }
});

// Διαχείριση αλλαγής κωδικού
document.addEventListener('submit', async e => {

    const form = e.target;

    if (form.id !== 'newPasswordForm') {
        return;
    }

    e.preventDefault();

    const data = Object.fromEntries(new FormData(form));
    const message = document.getElementById('resetMessage');
    const button = form.querySelector('button[type="submit"]');

    if (data.password !== data.confirmPassword) {

        message.textContent =
            'Οι δύο κωδικοί δεν είναι ίδιοι.';

        return;
    }

    if (data.password.length < 8) {

        message.textContent =
            'Ο κωδικός πρέπει να έχει τουλάχιστον 8 χαρακτήρες.';

        return;
    }

    button.disabled = true;

    try {

        if (!(await window.Auth.isPasswordRecovery())) {

            message.textContent =
                'Ο σύνδεσμος επαναφοράς δεν είναι πλέον έγκυρος.';

            return;
        }

        await window.Auth.updatePassword(data.password);

        await window.Auth.logout();

        location.replace('/#profile');

    } catch (error) {

        message.textContent =
            'Η αλλαγή κωδικού απέτυχε. Δοκίμασε ξανά.';

    } finally {

        button.disabled = false;
    }
});


// Εναλλαγή μεταξύ των φορμών authentication
document.addEventListener('click', e => {

    const button = e.target.closest('[data-auth-view]');

    if (!button) return;

    const card = button.closest('.auth-card');

    if (!card) return;

    const view = button.dataset.authView;

    const googleSection = card.querySelector('#googleAuthSection');

    if (googleSection) {
        googleSection.hidden = view === 'reset';
}

    const forms = {
        login: 'loginForm',
        register: 'registerForm',
        reset: 'resetRequestForm'
    };

    if (!forms[view]) return;

    // Εμφανίζουμε μόνο την επιλεγμένη φόρμα
    Object.entries(forms).forEach(([name, id]) => {

        const form = card.querySelector('#' + id);

        if (form) {
            form.hidden = name !== view;
        }
    });

    // Ενημέρωση ενεργής καρτέλας
    card.querySelectorAll('.auth-tab').forEach(tab => {

        tab.setAttribute(
            'aria-pressed',
            String(tab.dataset.authView === view)
        );
    });

    // Καθαρισμός προηγούμενων μηνυμάτων
    const message = card.querySelector('#authMessage');

    if (message) {
        message.textContent = '';
    }
});

// Σύνδεση μέσω Google
document.addEventListener('click', async e => {

    const button = e.target.closest('#googleLoginButton');

    if (!button) return;

    const message = document.getElementById('authMessage');

    button.disabled = true;

    message.textContent = 'Σύνδεση με Google...';

    try {

        await window.Auth.loginWithGoogle();

    } catch (error) {

        message.textContent =
            'Η σύνδεση με Google απέτυχε. Δοκίμασε ξανά.';

        button.disabled = false;
    }
});