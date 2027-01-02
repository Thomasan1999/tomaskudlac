import { existsSync, readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import dayjs from 'dayjs';
import sk from '../src/locales/sk';
import cz from '../src/locales/cz';
import en from '../src/locales/en';
import { profilePage, birthDate, createLanguages, phoneNumber } from '../src/store/profile';

const escapeHtml = (value: string): string =>
    value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export function portfolio(): Plugin {
    const languages = createLanguages().map(String);
    const age = dayjs().diff(birthDate, 'year');
    const headersFile = new URL('../../server/headers.php', import.meta.url);
    const headers = existsSync(headersFile) ? readFileSync(headersFile, 'utf8') : '';
    const variants = Object.entries({ sk, cz, en }).map(([lang, { sections }]) => {
        const path = lang === 'sk' ? '' : lang + '/';
        const { aboutMyself, projects, contact } = sections;
        const name = 'Tomáš Kudláč';
        const works = Object.values(projects.projects);
        const profile = profilePage(lang, projects);
        const blocks = [
            ...aboutMyself.columns.map(({ title, text }) => ({
                title,
                text: text
                    .replace('{{age}}', String(age))
                    .replace('{{programmingLanguages}}', languages.join(', '))
                    .replace(/\s+/g, ' '),
                href: '',
            })),
            ...works.map(({ title, href, frontEndDesc, backEndDesc, designDesc }) => ({
                title,
                href,
                text: [
                    projects.frontEndLabel + ' — ' + frontEndDesc,
                    projects.backEndLabel + ' — ' + backEndDesc,
                    projects.designLabel + ' — ' + designDesc,
                ].join(', '),
            })),
            { title: contact.title, text: phoneNumber, href: 'tel:' + phoneNumber },
        ];
        const markdown =
            [
                '# ' + name,
                ...blocks.map(
                    ({ title, text, href }) =>
                        '## ' + title + '\n\n' + text + (href ? '\n\n[' + title + '](' + href + ')' : ''),
                ),
            ].join('\n\n') + '\n';
        const fileName = path + 'index.md';
        const body =
            '<main><h1>' +
            name +
            '</h1>' +
            blocks
                .map(
                    ({ title, text, href }) =>
                        '<h2>' +
                        (href
                            ? '<a href="' + escapeHtml(href) + '">' + escapeHtml(title) + '</a>'
                            : escapeHtml(title)) +
                        '</h2><p>' +
                        escapeHtml(text.replaceAll('*', '')) +
                        '</p>',
                )
                .join('') +
            '</main>';
        const condition = "<?php if ($lang === '" + lang + "'): ?>";
        return {
            fileName,
            markdown,
            head:
                condition +
                '<script id="portfolio-profile" type="application/ld+json">' +
                JSON.stringify(profile).replaceAll('<', '\\u003c') +
                '</script><?php endif; ?>',
            body: condition + body + '<?php endif; ?>',
        };
    });
    return {
        name: 'portfolio-formats',
        apply: 'build',
        buildStart() {
            for (const { fileName, markdown } of variants) this.emitFile({ type: 'asset', fileName, source: markdown });
        },
        transformIndexHtml: {
            order: 'post',
            handler(html) {
                return (
                    headers +
                    html
                        .replace('</head>', () => variants.map((v) => v.head).join('') + '</head>')
                        .replace(
                            '<div id="app"></div>',
                            () => '<div id="app">' + variants.map((v) => v.body).join('') + '</div>',
                        )
                );
            },
        },
    };
}
