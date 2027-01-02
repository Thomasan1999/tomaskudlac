import { profilePage } from './profile';
import sk from '../locales/sk';
import en from '../locales/en';
import cz from '../locales/cz';

it.each([
    ['sk', 'sk', '/', sk],
    ['cz', 'cs', '/cz/', cz],
    ['en', 'en', '/en/', en],
] as const)('builds the %s portfolio metadata', (lang, code, path, locale) => {
    const { projects } = locale.sections;
    const profile = profilePage(lang, projects);
    expect(profile).toMatchObject({
        inLanguage: code,
        url: 'https://tomaskudlac.sk' + path,
        mainEntity: { '@type': 'Person' },
    });
    expect(profile.hasPart).toHaveLength(Object.keys(projects.projects).length);
});
