
/* HIRELOOP — NAVIGATION */

document.addEventListener('DOMContentLoaded', () => {

    const nav = document.getElementById('main-nav');

    if (!nav) return;

    function createLink(label, href) {

        const link = document.createElement('a');

        link.textContent = label;
        link.href = href;

        return link;
    }

    nav.replaceChildren();

    nav.appendChild(
        createLink('Home', './')
    );

    nav.appendChild(
        createLink('Job Board', '#jobs-heading')
    );

    const demoLabel = document.createElement('span');

    demoLabel.className = 'demo-label';
    demoLabel.textContent = 'Demo version';

    nav.appendChild(demoLabel);

});
