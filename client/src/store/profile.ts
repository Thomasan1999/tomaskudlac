import type { ProfilePage, ProfileProjects } from './types';
import { ProgrammingLanguage } from './ProgrammingLanguage';
export const phoneNumber = '+420705958382';
export const birthDate = '1999-06-30T08:30:00+02:00';
export const createLanguages = (): ProgrammingLanguage[] =>
    [
        {
            children: [
                {
                    home: true,
                    title: 'Vue.js',
                },
                {
                    home: true,
                    title: 'TypeScript',
                },
                {
                    home: true,
                    title: 'Node.js',
                },
            ],
            home: true,
            title: 'JS',
        },
        {
            an: true,
            home: true,
            title: 'HTML',
        },
        {
            children: [
                {
                    title: 'Stylus',
                },
                {
                    title: 'SCSS',
                },
                {
                    title: 'Less',
                },
            ],
            home: true,
            title: 'CSS',
        },
        {
            children: [
                {
                    home: true,
                    title: 'PostgreSQL',
                },
            ],
            title: 'SQL',
        },
        {
            children: [
                {
                    home: true,
                    title: 'MongoDB',
                },
            ],
            title: 'NoSQL',
        },
        {
            home: true,
            title: 'PHP',
        },
    ].map((language) => new ProgrammingLanguage(language));

export function profilePage(lang: string, projects: ProfileProjects): ProfilePage {
    const path = lang === 'sk' ? '' : lang + '/';
    return {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        url: 'https://tomaskudlac.sk/' + path,
        inLanguage: lang === 'cz' ? 'cs' : lang,
        mainEntity: {
            '@type': 'Person',
            name: 'Tomáš Kudláč',
            telephone: phoneNumber,
            knowsAbout: createLanguages().map(String),
        },
        hasPart: Object.values(projects.projects).map(({ title, href }) => ({
            '@type': 'CreativeWork',
            name: title,
            url: href,
        })),
    };
}
