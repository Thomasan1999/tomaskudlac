<script lang="ts" setup>
    import { computed, useTemplateRef, onMounted, onUnmounted } from 'vue';
    import useStore from '@/store';
    import { registerPortfolioTools } from './portfolioTools';
    import ContactFormField from '@/components/main/contact/form/ContactFormField.vue';
    import { createContactFormFields, resetContactFormFields } from '@/components/main/contact/form/contactFormFields';
    import type { ContactFormFieldData } from '@/components/main/contact/form/types';
    import { ToastType } from '@/store/types';
    import ContactFormBottomPart from '@/components/main/contact/form/ContactFormBottomPart.vue';

    const store = useStore();

    const onSubmit = async (): Promise<void> => {
        const form = root.value!;

        touch();

        if (!valid.value) {
            return;
        }

        const { apiMessages } = locales.value;

        return fetch(form.action, { body: new FormData(form), method: form.method })
            .then(async (res) => {
                if (res.status >= 400) {
                    throw new Error(await res.text());
                }

                store.addToast({
                    message: apiMessages.success,
                    type: ToastType.SUCCESS,
                });

                // `form.reset()` only clears the DOM inputs; the values the template is bound to live in `fields`.
                resetContactFormFields(fields);
            })
            .catch((err: Error) => {
                store.addToast({
                    message: apiMessages[err.message] ?? apiMessages['Unable to send the email'],
                    type: ToastType.FAIL,
                });
            });
    };

    /**
     * Marking the field touched here as well used to be harmless but redundant - an error only renders once the
     * field is no longer being typed into, which is `blur`, and `blur` sets `touched` itself. It also meant clearing
     * the fields after a submit immediately marked them all touched again, so the emptied required fields came back
     * showing errors.
     */
    const onValidSet = (field: ContactFormFieldData, newValue: boolean): void => {
        field.valid = newValue;
    };

    const touch = (): void => {
        fields.forEach((field) => {
            field.touched = true;
        });
    };

    const fields = createContactFormFields();

    const root = useTemplateRef('root');
    let dispose: (() => void) | undefined;
    onMounted(() => {
        dispose = registerPortfolioTools(store, fields, root.value!);
    });
    onUnmounted(() => dispose?.());

    const submitDisabled = computed(() => touched.value && !valid.value);

    const language = computed(() => store.language);

    const locales = computed(() => store.locales.sections.contact.form);

    const touched = computed(() => fields.some((field) => field.touched));

    const valid = computed(() => fields.every((field) => field.valid));
</script>

<template>
    <form
        ref="root"
        data-testid="contact-form"
        class="font-contact lg:-ml-label flex w-full max-w-none flex-col gap-5 lg:max-w-175"
        action="/contact-form/send-mail"
        method="post"
        @submit.prevent="onSubmit"
    >
        <ContactFormField
            v-for="field in fields"
            :key="field.name"
            v-bind="field"
            v-model="field.value"
            :label="locales[field.name]"
            @blur="field.touched = true"
            @validSet="(newValue) => onValidSet(field, newValue)"
        />
        <input
            hidden
            name="lang"
            :value="language"
        />
        <ContactFormBottomPart
            :formValid="valid"
            :submitDisabled="submitDisabled"
        />
    </form>
</template>
