
/* ========================================
   HIRELOOP — ADMIN DASHBOARD
======================================== */

document.addEventListener('DOMContentLoaded', async () => {
    const dashboard = document.querySelector('.admin-container');
    const tableBody = document.getElementById('admin-ads-body');

    if (!dashboard || !tableBody) return;

    // ========================================
    // ELEMENTS
    // ========================================

    const searchInput = document.getElementById('admin-search');
    const resultsCount = document.getElementById('admin-results-count');
    const message = document.getElementById('admin-message');
    const previousButton = document.getElementById('admin-prev');
    const nextButton = document.getElementById('admin-next');
    const pageInfo = document.getElementById('admin-page-info');

    const createButton = document.getElementById('create-ad-button');
    const editor = document.getElementById('admin-editor');
    const editorTitle = document.getElementById('admin-editor-title');
    const editorMessage = document.getElementById('admin-editor-message');
    const form = document.getElementById('admin-ad-form');
    const cancelButton = document.getElementById('admin-cancel-button');
    const saveButton = document.getElementById('admin-save-button');

    const deletePanel = document.getElementById('admin-delete-panel');
    const deleteDescription = document.getElementById('admin-delete-description');
    const deleteMessage = document.getElementById('admin-delete-message');
    const confirmDeleteButton = document.getElementById('admin-confirm-delete');
    const cancelDeleteButton = document.getElementById('admin-cancel-delete');

    // ========================================
    // STATE
    // ========================================

    let advertisements = [];
    let currentPage = 1;
    let editingAd = null;

    const pageSize = 5;

    // Hide dashboard until the admin role has been verified.
    dashboard.hidden = true;

    // ========================================
    // ADMIN AUTHORIZATION
    // ========================================

    if (!getToken()) {
        window.location.replace('/login');
        return;
    }

    try {
        const account = await api.get('/auth/me');

        if (account.role !== 'admin') {
            window.location.replace('/account');
            return;
        }

        dashboard.hidden = false;

    } catch (error) {
        // Do not remove the token for a possible network error.
        window.location.replace('/login');
        return;
    }

    // ========================================
    // MESSAGES
    // ========================================

    function showMessage(text, isError = false) {
        message.textContent = text;

        message.classList.toggle('error-message', isError);
        message.classList.toggle(
            'success-message',
            !isError && Boolean(text)
        );
    }

    // ========================================
    // SEARCH AND PAGINATION
    // ========================================

    function filteredAds() {
        const query = searchInput.value.trim().toLowerCase();

        return advertisements.filter(ad =>
            String(ad.title || '').toLowerCase().includes(query) ||
            String(ad.summary || '').toLowerCase().includes(query)
        );
    }

    function createCell(value) {
        const cell = document.createElement('td');
        cell.textContent = value ?? '—';
        return cell;
    }

    function createActionButton(label, action, ad) {
        const button = document.createElement('button');

        button.type = 'button';
        button.textContent = label;
        button.className = 'admin-action-button';

        button.addEventListener('click', () => action(ad));

        return button;
    }

    function renderTable() {
        const filtered = filteredAds();

        const totalPages = Math.max(
            1,
            Math.ceil(filtered.length / pageSize)
        );

        currentPage = Math.min(currentPage, totalPages);

        const start = (currentPage - 1) * pageSize;
        const visibleAds = filtered.slice(start, start + pageSize);

        tableBody.replaceChildren();

        // Empty state
        if (visibleAds.length === 0) {
            const row = document.createElement('tr');
            const cell = createCell('No advertisements found.');

            cell.colSpan = 4;
            row.appendChild(cell);
            tableBody.appendChild(row);
        }

        visibleAds.forEach(ad => {
            const row = document.createElement('tr');

            row.appendChild(createCell(ad.title));
            row.appendChild(createCell(ad.summary));
            row.appendChild(createCell(`#${ad.id}`));

            const actionsCell = document.createElement('td');
            actionsCell.className = 'admin-row-actions';

            // View advertisement
            actionsCell.appendChild(
                createActionButton(
                    'View',
                    selected => window.location.assign(
                        `/?ad=${encodeURIComponent(selected.id)}`
                    ),
                    ad
                )
            );

            // Edit advertisement (preview only)
            actionsCell.appendChild(
                createActionButton(
                    'Edit',
                    selected => openEditForm(selected),
                    ad
                )
            );

            // Delete advertisement (confirmation only)
            actionsCell.appendChild(
                createActionButton(
                    'Delete',
                    selected => openDeleteConfirmation(selected),
                    ad
                )
            );

            row.appendChild(actionsCell);
            tableBody.appendChild(row);
        });

        resultsCount.textContent =
            `${filtered.length} advertisement${filtered.length === 1 ? '' : 's'} found`;

        pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;

        previousButton.disabled = currentPage === 1;
        nextButton.disabled = currentPage === totalPages;
    }

    // ========================================
    // LOAD ADVERTISEMENTS
    // ========================================

    async function loadAds() {
        showMessage('');

        // Loading state
        tableBody.replaceChildren();

        const loadingRow = document.createElement('tr');
        const loadingCell = createCell('Loading advertisements...');

        loadingCell.colSpan = 4;
        loadingCell.setAttribute('role', 'status');

        loadingRow.appendChild(loadingCell);
        tableBody.appendChild(loadingRow);

        resultsCount.textContent = 'Loading...';
        pageInfo.textContent = '—';

        previousButton.disabled = true;
        nextButton.disabled = true;
        searchInput.disabled = true;

        try {
            const data = await api.get('/ads');

            if (!Array.isArray(data)) {
                throw new Error('Unexpected API response.');
            }

            advertisements = data;
            currentPage = 1;

            renderTable();

        } catch (error) {
            advertisements = [];

            // Error state
            tableBody.replaceChildren();

            const errorRow = document.createElement('tr');
            const errorCell = createCell('Unable to load advertisements.');

            errorCell.colSpan = 4;
            errorCell.setAttribute('role', 'alert');

            errorRow.appendChild(errorCell);
            tableBody.appendChild(errorRow);

            resultsCount.textContent = 'Loading failed';
            pageInfo.textContent = '—';

            previousButton.disabled = true;
            nextButton.disabled = true;

            showMessage(
                error.message || 'An unexpected error occurred.',
                true
            );

        } finally {
            searchInput.disabled = false;
        }
    }

    // ========================================
    // CREATE ADVERTISEMENT FORM FIELDS
    // ========================================

    const fields = [
        {
            name: 'title',
            label: 'Job title',
            type: 'text'
        },
        {
            name: 'summary',
            label: 'Short summary',
            type: 'textarea'
        },
        {
            name: 'description',
            label: 'Full description',
            type: 'textarea'
        },
        {
            name: 'company_id',
            label: 'Company ID',
            type: 'number'
        },
        {
            name: 'category_id',
            label: 'Category ID',
            type: 'number'
        }
    ];

    fields.forEach(field => {
        const group = document.createElement('div');
        group.className = 'form-group';

        const label = document.createElement('label');
        label.htmlFor = `admin-${field.name}`;
        label.textContent = field.label;

        const input = field.type === 'textarea'
            ? document.createElement('textarea')
            : document.createElement('input');

        input.id = `admin-${field.name}`;
        input.name = field.name;
        input.required = true;

        if (field.type !== 'textarea') {
            input.type = field.type;
        } else {
            input.rows = 4;
        }

        if (field.type === 'number') {
            input.min = '1';
            input.step = '1';
        }

        group.append(label, input);

        form.insertBefore(
            group,
            form.querySelector('.admin-form-actions')
        );
    });

    // ========================================
    // OPEN CREATE FORM
    // ========================================

    createButton.addEventListener('click', () => {
        editingAd = null;

        deletePanel.hidden = true;
        editor.hidden = false;

        editorTitle.textContent = 'Create advertisement';
        editorMessage.textContent = '';
        editorMessage.className = '';

        form.reset();

        saveButton.disabled = false;
        saveButton.textContent = 'Save advertisement';

        editor.scrollIntoView({ behavior: 'smooth' });
    });

    // ========================================
    // OPEN EDIT FORM — PREVIEW MODE
    // ========================================

    function openEditForm(ad) {
        editingAd = ad;

        deletePanel.hidden = true;
        editor.hidden = false;

        editorTitle.textContent = `Edit advertisement #${ad.id}`;

        editorMessage.textContent =
            'Preview mode: saving changes will be available when the update API is ready.';

        editorMessage.className = '';

        form.reset();

        // These fields are available from GET /ads.
        form.elements.namedItem('title').value = ad.title || '';
        form.elements.namedItem('summary').value = ad.summary || '';

        // GET /ads does not provide the remaining details.
        // Leave them empty rather than inventing values.
        form.elements.namedItem('description').value = '';
        form.elements.namedItem('company_id').value = '';
        form.elements.namedItem('category_id').value = '';

        // No update request can be sent in preview mode.
        saveButton.disabled = true;
        saveButton.textContent = 'Update unavailable';

        editor.scrollIntoView({ behavior: 'smooth' });
    }

    // ========================================
    // CLOSE CREATE / EDIT FORM
    // ========================================

    cancelButton.addEventListener('click', () => {
        editingAd = null;

        editor.hidden = true;
        form.reset();

        editorMessage.textContent = '';
        editorMessage.className = '';

        saveButton.disabled = false;
        saveButton.textContent = 'Save advertisement';
    });

    // ========================================
    // DELETE CONFIRMATION — PREVIEW MODE
    // ========================================

    function openDeleteConfirmation(ad) {
        editingAd = null;

        editor.hidden = true;
        deletePanel.hidden = false;

        deleteDescription.textContent =
            `Are you sure you want to delete "${ad.title}" (#${ad.id})?`;

        deleteMessage.textContent = '';
        deleteMessage.className = '';

        deletePanel.scrollIntoView({ behavior: 'smooth' });
    }

    cancelDeleteButton.addEventListener('click', () => {
        deletePanel.hidden = true;
        deleteMessage.textContent = '';
    });

    confirmDeleteButton.addEventListener('click', () => {
        // No DELETE request is sent.
        deleteMessage.textContent =
            'Deletion is not available yet. The DELETE API route must be implemented first.';

        deleteMessage.className = 'error-message';
    });

    // ========================================
    // SUBMIT CREATE ADVERTISEMENT
    // ========================================

    form.addEventListener('submit', async event => {
        event.preventDefault();

        // Extra protection: never submit an edit as a creation.
        if (editingAd !== null) {
            editorMessage.textContent =
                'Editing is currently in preview mode. No changes have been saved.';

            return;
        }

        if (!form.reportValidity()) return;

        const values = new FormData(form);

        const payload = {
            title: String(values.get('title')).trim(),
            summary: String(values.get('summary')).trim(),
            description: String(values.get('description')).trim(),
            company_id: Number(values.get('company_id')),
            category_id: Number(values.get('category_id'))
        };

        if (
            !payload.title ||
            !payload.summary ||
            !payload.description ||
            !Number.isInteger(payload.company_id) ||
            payload.company_id < 1 ||
            !Number.isInteger(payload.category_id) ||
            payload.category_id < 1
        ) {
            editorMessage.textContent =
                'Please complete all fields correctly.';

            editorMessage.className = 'error-message';
            return;
        }

        saveButton.disabled = true;
        saveButton.textContent = 'Saving...';

        editorMessage.textContent = '';
        editorMessage.className = '';

        try {
            // Existing API route for creating an advertisement.
            await api.post('/ads', payload);

            editor.hidden = true;
            form.reset();

            currentPage = 1;
            searchInput.value = '';

            await loadAds();

            showMessage('Advertisement created successfully!');

        } catch (error) {
            editorMessage.textContent = error.message;
            editorMessage.className = 'error-message';

        } finally {
            saveButton.disabled = false;
            saveButton.textContent = 'Save advertisement';
        }
    });

    // ========================================
    // SEARCH EVENTS
    // ========================================

    searchInput.addEventListener('input', () => {
        currentPage = 1;
        renderTable();
    });

    // ========================================
    // PAGINATION EVENTS
    // ========================================

    previousButton.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderTable();
        }
    });

    nextButton.addEventListener('click', () => {
        const totalPages = Math.ceil(filteredAds().length / pageSize);

        if (currentPage < totalPages) {
            currentPage++;
            renderTable();
        }
    });

    // ========================================
    // INITIAL LOAD
    // ========================================

    // Only an authorized administrator reaches this point.
    await loadAds();
});
