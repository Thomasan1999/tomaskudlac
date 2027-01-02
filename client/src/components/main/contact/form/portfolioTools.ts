import type useStore from '@/store';
import { phoneNumber } from '@/store/profile';
import type { ContactFormFieldData } from './types';
import type {
    PortfolioWindow,
    PortfolioDocument,
    PortfolioNavigator,
    ToolInput,
    ToolProperties,
    ToolHandler,
    ToolResult,
} from './portfolioTools.types';

export function registerPortfolioTools(
    store: ReturnType<typeof useStore>,
    fields: ContactFormFieldData[],
    form: HTMLFormElement,
): (() => void) | undefined {
    const manager = (window as PortfolioWindow).toolManager;
    const registry =
        manager ?? (document as PortfolioDocument).modelContext ?? (navigator as PortfolioNavigator).modelContext;
    if (!registry?.registerTool) return;

    const controller = new AbortController();
    const { signal } = controller;
    const names: string[] = [];
    const register = (name: string, description: string, run: ToolHandler, properties: ToolProperties = {}): void => {
        const inputSchema = { type: 'object', properties, additionalProperties: false };
        const outputSchema = { type: 'object', properties: { result: {} }, required: ['result'] };
        const execute = async (input: ToolInput): Promise<ToolResult> => {
            const result = run(input);
            return manager
                ? { result }
                : { content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: { result } };
        };
        const options = { description, inputSchema, outputSchema };
        const tool = manager
            ? { name, signal, execute, naturalLanguageProperties: { title: name, ...options } }
            : { name, execute, ...options };
        // Experimental browser APIs must never prevent manual use of the form.
        void Promise.resolve()
            .then(async () => {
                if (signal.aborted) return;
                await registry.registerTool(tool, { signal });
                names.push(name);
            })
            .catch(() => {});
    };
    register('get_skills', 'List technologies used by Tomáš Kudláč.', () => store.programmingLanguages.map(String));
    register('get_projects', 'List portfolio projects, URLs and contributions.', () =>
        Object.values(store.locales.sections.projects.projects),
    );
    register('get_experience', 'Read the current professional background.', () =>
        store.locales.sections.aboutMyself.columns[0].text.replace('{{age}}', String(store.age)).replace(/\s+/g, ' '),
    );
    register('get_contact', 'Get the public phone number and website.', () => ({
        phone: phoneNumber,
        url: 'https://tomaskudlac.sk/',
    }));
    register(
        'prepare_contact_form',
        'Fill empty contact fields for manual review. Only the visitor can submit.',
        (input) => {
            const filled: string[] = [];
            for (const field of fields) {
                const value = input[field.name];
                if (
                    !field.value &&
                    typeof value === 'string' &&
                    value.trim() &&
                    value.length <= (field.maxlength ?? 10000)
                ) {
                    field.value = value;
                    filled.push(field.name);
                }
            }
            form.scrollIntoView({ block: 'center' });
            return { filled, sent: false };
        },
        Object.fromEntries(
            fields.map(({ name, maxlength }) => [name, { type: 'string', maxLength: maxlength ?? 10000 }]),
        ),
    );
    return () => {
        controller.abort();
        if (!manager) for (const name of names) registry.unregisterTool?.(name);
    };
}
