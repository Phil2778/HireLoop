
/* HIRELOOP — DEMO API */

// Fictional job listings for the portfolio demonstration.

const demoAds = [
    {
        id: 1,
        title: 'Frontend Developer',
        company: 'Pixel Studio',
        category: 'Technology',
        summary: 'Build modern and responsive web interfaces in a creative environment.',
        description: 'Develop interactive websites using HTML, CSS and JavaScript. Collaborate with designers to create intuitive user experiences.',
        location: 'Paris, France',
        contract: 'Full-time',
        salary: '€38,000 – €45,000 / year'
    },
    {
        id: 2,
        title: 'Cybersecurity Analyst',
        company: 'SecureLab',
        category: 'Technology',
        summary: 'Protect information systems and investigate security threats.',
        description: 'Monitor security events, identify vulnerabilities and contribute to the protection of digital infrastructures.',
        location: 'Nice, France',
        contract: 'Full-time',
        salary: '€40,000 – €48,000 / year'
    },
    {
        id: 3,
        title: 'Software Engineer',
        company: 'NovaTech',
        category: 'Technology',
        summary: 'Design and develop innovative software solutions.',
        description: 'Develop reliable applications, maintain existing software and participate in technical design and testing.',
        location: 'Lyon, France',
        contract: 'Full-time',
        salary: '€42,000 – €52,000 / year'
    },
    {
        id: 4,
        title: 'Project Manager',
        company: 'Horizon Consulting',
        category: 'Management',
        summary: 'Coordinate ambitious projects from planning to delivery.',
        description: 'Manage project timelines, coordinate stakeholders and ensure that objectives are achieved on schedule.',
        location: 'Paris, France',
        contract: 'Full-time',
        salary: '€40,000 – €50,000 / year'
    },
    {
        id: 5,
        title: 'Product Manager',
        company: 'Bloom Digital',
        category: 'Management',
        summary: 'Shape the future of digital products and define their roadmap.',
        description: 'Identify user needs, define product priorities and coordinate the delivery of new features.',
        location: 'Bordeaux, France',
        contract: 'Full-time',
        salary: '€45,000 – €55,000 / year'
    },
    {
        id: 6,
        title: 'Business Manager',
        company: 'Alto Group',
        category: 'Management',
        summary: 'Develop new business opportunities and manage strategic accounts.',
        description: 'Build client relationships, identify growth opportunities and contribute to business strategy.',
        location: 'Marseille, France',
        contract: 'Full-time',
        salary: '€38,000 – €48,000 / year'
    },
    {
        id: 7,
        title: 'Community Manager',
        company: 'Social Wave',
        category: 'Marketing',
        summary: 'Create engaging content and develop online communities.',
        description: 'Manage social media accounts, create editorial calendars and analyse audience engagement.',
        location: 'Nice, France',
        contract: 'Full-time',
        salary: '€28,000 – €35,000 / year'
    },
    {
        id: 8,
        title: 'Digital Marketing Specialist',
        company: 'Bright Agency',
        category: 'Marketing',
        summary: 'Create and optimise creative digital marketing campaigns.',
        description: 'Develop digital campaigns, analyse performance indicators and improve online visibility.',
        location: 'Lille, France',
        contract: 'Full-time',
        salary: '€32,000 – €40,000 / year'
    },
    {
        id: 9,
        title: 'Communication Officer',
        company: 'Studio Echo',
        category: 'Marketing',
        summary: 'Develop creative communication strategies and brand content.',
        description: 'Produce communication materials, coordinate campaigns and maintain a consistent brand identity.',
        location: 'Remote',
        contract: 'Full-time',
        salary: '€30,000 – €38,000 / year'
    }
];

// Simulate a server response.

function demoDelay(duration = 250) {
    return new Promise(resolve => {
        setTimeout(resolve, duration);
    });
}

// Simulated HTTP methods.

const api = {

    async get(endpoint) {

        await demoDelay();

        if (endpoint === '/ads') {
            return demoAds.map(ad => ({ ...ad }));
        }

        const match = endpoint.match(/^\/ads\/(\d+)$/);

        if (match) {

            const id = Number(match[1]);

            const ad = demoAds.find(item => item.id === id);

            if (!ad) {
                throw new Error('Opportunity not found.');
            }

            return { ...ad };
        }

        throw new Error('Endpoint unavailable in demo mode.');
    },

    async post(endpoint, body) {

        await demoDelay(500);

        const match = endpoint.match(
            /^\/ads\/(\d+)\/applications$/
        );

        if (match) {

            const id = Number(match[1]);

            if (!demoAds.some(ad => ad.id === id)) {
                throw new Error('Opportunity not found.');
            }

            if (
                !body ||
                !body.first_name ||
                !body.last_name ||
                !body.email ||
                !body.message
            ) {
                throw new Error('Please complete all required fields.');
            }

            // No personal information is transmitted or stored.

            return {
                success: true,
                demo: true
            };
        }

        throw new Error('Endpoint unavailable in demo mode.');
    }

};
