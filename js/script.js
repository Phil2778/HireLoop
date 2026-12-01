
/* ==========================================
   HIRELOOP — JOB BOARD
========================================== */

const list = document.getElementById('ads');
const searchInput = document.getElementById('job-search');
const searchForm = document.getElementById('search-form');
const filterButtons = document.querySelectorAll('.filter');
const resultsCount = document.getElementById('results-count');
const emptyState = document.getElementById('empty-state');

let allAds = [];
let activeFilter = 'all';

// Create HTML elements safely.
function el(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text ?? '';

    if (className) {
        node.className = className;
    }

    return node;
}

// Use the shared API helper.
async function getJson(url) {
    return api.get(url.startsWith('/api/') ? url.slice(4) : url);
}

// Temporary categories based on the advertisement text.
// Marketing comes first so "Community Manager" is classified correctly.
function getCategory(ad) {

    if (ad.category) {
        const category = ad.category.toLowerCase();

        if (['technology', 'management', 'marketing'].includes(category)) {
            return category;
        }
    }

    const text = `${ad.title || ''} ${ad.summary || ''}`.toLowerCase();

    if (/marketing|community|social|communication|audience/.test(text)) {
        return 'marketing';
    }

    if (/developer|python|software|backend|frontend|engineer|programming|tech/.test(text)) {
        return 'technology';
    }

    if (/manager|management|project|roadmap|lead/.test(text)) {
        return 'management';
    }

    return 'other';
}

// Create a labelled form field.
function createField(labelText, name, type = 'text', required = true) {
    const group = document.createElement('div');
    group.className = 'form-group';

    const label = el('label', labelText);
    const input = document.createElement('input');

    input.type = type;
    input.name = name;
    input.id = `apply-${name}-${crypto.randomUUID()}`;
    input.required = required;

    // Let the browser autofill the fields it knows.
    const autocomplete = {
        first_name: 'given-name',
        last_name: 'family-name',
        email: 'email',
        phone: 'tel'
    };

    if (autocomplete[name]) {
        input.autocomplete = autocomplete[name];
    }

    if (name === 'email') {
        input.placeholder = 'you@example.com';
    }

    if (!required) {
        input.placeholder = 'Optional';
    }

    label.htmlFor = input.id;
    group.append(label, input);

    return group;
}

// Create the application form for an advertisement.
function createApplicationForm(ad) {
    const container = document.createElement('div');
    container.className = 'application-container';
    container.hidden = true;

    const heading = el('h3', 'Try the application form');

    const demoNotice = el(
        'p',
        'Demo only. Please use fictional information. No data will be sent or stored.',
        'meta'
    );

    const form = document.createElement('form');
    form.className = 'application-form';

    // Field names match the API: POST /ads/:id/applications.
    const firstNameField = createField('First name', 'first_name');
    const lastNameField = createField('Last name', 'last_name');
    const emailField = createField('Email address', 'email', 'email');
    const phoneField = createField('Phone', 'phone', 'tel', false);

    const messageGroup = document.createElement('div');
    messageGroup.className = 'form-group';

    const messageLabel = el('label', 'Your message');
    const messageInput = document.createElement('textarea');

    messageInput.id = `apply-message-${crypto.randomUUID()}`;
    messageInput.name = 'message';
    messageInput.rows = 5;
    messageInput.required = true;
    messageInput.placeholder = "Tell the company why you're interested...";

    messageLabel.htmlFor = messageInput.id;
    messageGroup.append(messageLabel, messageInput);

    const submitButton = el('button', 'Send application →');
    submitButton.type = 'submit';
    submitButton.className = 'apply-submit';

    const feedback = el('p', '');
    feedback.className = 'application-feedback';
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-live', 'polite');

    form.append(
        firstNameField,
        lastNameField,
        emailField,
        phoneField,
        messageGroup,
        submitButton,
        feedback
    );

    form.addEventListener('submit', async event => {
        event.preventDefault();

        if (!form.reportValidity()) {
            return;
        }

        const formData = new FormData(form);

        const application = {
            first_name: String(formData.get('first_name') || '').trim(),
            last_name: String(formData.get('last_name') || '').trim(),
            email: String(formData.get('email') || '').trim(),
            message: String(formData.get('message') || '').trim()
        };

        // The phone number is optional: only send it when it is filled in.
        const phone = String(formData.get('phone') || '').trim();

        if (phone) {
            application.phone = phone;
        }

        if (!application.first_name || !application.last_name || !application.email || !application.message) {
            feedback.textContent = 'Please complete all fields.';
            feedback.className = 'application-feedback error';
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = 'Processing...';
        feedback.textContent = '';
        feedback.className = 'application-feedback';

        try {
            // The API expects POST /ads/:id/applications.
            // api.js automatically adds the /api prefix.
            await api.post(`/ads/${encodeURIComponent(ad.id)}/applications`, application);

            feedback.textContent = 'Demo application completed! No data was sent.';            
            feedback.className = 'application-feedback success';

            form.reset();

            // Prevent sending the same application twice by accident.
            submitButton.textContent = 'Demo completed';

        } catch (error) {
            feedback.textContent =
                error.message || 'Could not send your application. Please try again.';

            feedback.className = 'application-feedback error';

            submitButton.disabled = false;
            submitButton.textContent = 'Try again';
        }
    });

    container.append(heading, demoNotice, form);
    
    return container;

}

// Create one advertisement card.
function renderAd(ad) {
    const li = document.createElement('li');

    const categoryLabels = {
        technology: 'Technology',
        management: 'Management',
        marketing: 'Marketing',
        other: 'Opportunity'
    };

    const categoryTag = el(
        'span',
        categoryLabels[getCategory(ad)],
        'job-category'
    );

    const title = el('h2', ad.title);
    const summary = el('p', ad.summary);

    // Details section.
    const detailsButton = el('button', 'View details');
    detailsButton.type = 'button';
    detailsButton.setAttribute('aria-expanded', 'false');

    const detail = document.createElement('div');
    detail.className = 'detail';
    detail.hidden = true;

    detailsButton.addEventListener('click', async () => {
        if (!detail.hidden) {
            detail.hidden = true;
            detailsButton.textContent = 'View details';
            detailsButton.setAttribute('aria-expanded', 'false');
            return;
        }

        detailsButton.disabled = true;
        detailsButton.textContent = 'Loading...';

        try {
            const full = await getJson(`/api/ads/${ad.id}`);

            const description = el(
                'p',
                full.description || 'No additional description available.'
            );

            const metadata = [
                full.company,
                full.location,
                full.contract,
                full.salary
            ].filter(Boolean).join(' · ');

            detail.replaceChildren(description);

            if (metadata) {
                detail.append(el('p', metadata, 'meta'));
            }

            detail.hidden = false;
            detailsButton.textContent = 'Hide details';
            detailsButton.setAttribute('aria-expanded', 'true');

        } catch (error) {
            detail.replaceChildren(
                el('p', 'Could not load the details. Please try again.')
            );

            detail.hidden = false;
            detailsButton.textContent = 'View details';
            detailsButton.setAttribute('aria-expanded', 'true');

        } finally {
            detailsButton.disabled = false;
        }
    });

    // Application section.
    const applyButton = el('button', 'Apply now →', 'apply-button');
    applyButton.type = 'button';
    applyButton.setAttribute('aria-expanded', 'false');

    const applicationContainer = createApplicationForm(ad);

    applyButton.addEventListener('click', () => {
        const isOpening = applicationContainer.hidden;

        applicationContainer.hidden = !isOpening;
        applyButton.textContent = isOpening
            ? 'Close application'
            : 'Apply now →';

        applyButton.setAttribute('aria-expanded', String(isOpening));

        if (isOpening) {
            applicationContainer.querySelector('input')?.focus();
        }
    });

    const actions = document.createElement('div');
    actions.className = 'job-actions';
    actions.append(detailsButton, applyButton);

    li.append(
        categoryTag,
        title,
        summary,
        actions,
        detail,
        applicationContainer
    );

    return li;
}

// Filter advertisements without reloading the page.
function updateAds() {
    const query = searchInput.value.trim().toLowerCase();

    const filteredAds = allAds.filter(ad => {
    
    const searchableText = `
        ${ad.title || ''}
        ${ad.summary || ''}
        ${ad.company || ''}
        ${ad.location || ''}
        ${ad.category || ''}
    `.toLowerCase();

        const matchesSearch = searchableText.includes(query);

        const matchesCategory =
            activeFilter === 'all' || getCategory(ad) === activeFilter;

        return matchesSearch && matchesCategory;
    });

    list.replaceChildren(...filteredAds.map(renderAd));

    resultsCount.textContent =
        `${filteredAds.length} ${
            filteredAds.length === 1 ? 'opportunity' : 'opportunities'
        } found`;

    emptyState.hidden = filteredAds.length !== 0;
}

// Search as the user types.
searchInput.addEventListener('input', updateAds);

// Prevent search form from reloading the page.
searchForm.addEventListener('submit', event => {
    event.preventDefault();
    updateAds();
});

// Category filters.
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        activeFilter = button.dataset.filter;

        filterButtons.forEach(filter => {
            const isActive = filter === button;

            filter.classList.toggle('active', isActive);
            filter.setAttribute('aria-pressed', String(isActive));
        });

        updateAds();
    });
});

// Load advertisements from the API.
async function loadAds() {
    resultsCount.textContent = 'Loading opportunities...';

    try {
        allAds = await getJson('/api/ads');
        updateAds();

    } catch (error) {
        resultsCount.textContent = 'Unable to load opportunities.';

        list.replaceChildren();
        emptyState.hidden = true;

        list.append(
            el('li', 'Could not load the ads. Please try again.')
        );
    }
}

// Initialize the job board.
loadAds();
