import Main from '@/components/main/Main.vue';
import mockInitStore from '@/mocks/mockInitStore';
import MainSection from '@/components/main/MainSection.vue';
import mainSections from '@/components/main/mainSections';
import { nextTick } from 'vue';
import { buildCreateWrapper, getTestingSelector } from '@/utils/test';

const SECTION_LINK_SELECTOR = getTestingSelector('section-link');

let routerReplaceCallTimes = 0;

vi.mock('@/router', () => {
    return {
        default: {
            currentRoute: {
                value: {
                    hash: '',
                },
            },
            replace: () => {
                routerReplaceCallTimes++;
            },
        },
    };
});

const createWrapper = buildCreateWrapper(Main, undefined, {
    global: {
        stubs: ['font-awesome-icon', 'footer-component', 'HomeText', 'NavbarLanguageSwitcher'],
    },
});

describe('Main', () => {
    beforeAll(async () => {
        await mockInitStore();

        Element.prototype.scroll = function () {};
    });

    it('renders sections in the right order', () => {
        const wrapper = createWrapper();

        const mainSectionComponents = wrapper.findAllComponents(MainSection);

        mainSectionComponents.forEach((mainSection, mainSectionIndex) => {
            const name = mainSection.props('name');

            const order = mainSections[name].order;

            expect(order).toBe(mainSectionIndex);
        });
        wrapper.unmount();
    });

    it('releases section references on unmount', () => {
        const wrapper = createWrapper();
        const { sectionElements } = wrapper.vm as unknown as { sectionElements: Map<string, HTMLElement> };

        expect(sectionElements.size).toBe(Object.keys(mainSections).length);
        wrapper.unmount();
        expect(sectionElements.size).toBe(0);
    });

    it('replaces route on link click', async () => {
        const wrapper = createWrapper();

        const callTimesBeforeClick = routerReplaceCallTimes;

        await wrapper.get(SECTION_LINK_SELECTOR).trigger('click');

        await nextTick();

        expect(routerReplaceCallTimes).toBe(callTimesBeforeClick + 1);
        wrapper.unmount();
    });

    it('updates the route when scrolling to the last section', async () => {
        const wrapper = createWrapper();
        await nextTick();
        const beforeScroll = routerReplaceCallTimes;

        await wrapper.trigger('scroll');

        expect(routerReplaceCallTimes).toBeGreaterThan(beforeScroll);
        wrapper.unmount();
    });
});
