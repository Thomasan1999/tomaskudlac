import mockInitStore from '@/mocks/mockInitStore';
import useStore from '@/store';
import { createContactFormFields } from './contactFormFields';
import { registerPortfolioTools } from './portfolioTools';
import { flushPromises } from '@vue/test-utils';

it.each([
    ['toolManager', window],
    ['modelContext', document],
    ['modelContext', navigator],
] as const)('offers public information and drafts without submitting via %s', async (api, host) => {
    await mockInitStore();
    const registerTool = vi.fn();
    const unregisterTool = vi.fn();
    Object.defineProperty(host, api, { value: { registerTool, unregisterTool }, configurable: true });
    try {
        const form = document.createElement('form');
        form.scrollIntoView = vi.fn();
        const submit = vi.spyOn(form, 'submit');
        const fields = createContactFormFields();
        fields[0].value = 'Original';
        const dispose = registerPortfolioTools(useStore(), fields, form);
        await flushPromises();
        expect(registerTool).toHaveBeenCalledTimes(5);
        for (const [tool] of registerTool.mock.calls) {
            const response = await tool.execute({ name: 'Other', message: 'Hello', email: 'a'.repeat(65) });
            expect((response.structuredContent ?? response).result).toBeTruthy();
        }
        expect(fields.map((f) => f.value)).toEqual(['Original', '', '', 'Hello']);
        expect(submit).not.toHaveBeenCalled();
        dispose?.();
        expect(registerTool.mock.calls[0][1].signal.aborted).toBe(true);
    } finally {
        Reflect.deleteProperty(host, api);
    }
});
