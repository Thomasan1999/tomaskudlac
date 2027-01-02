export enum InitializingState {
    NOT_INITIALIZED,
    INITIALIZING,
    INITIALIZED,
}

export enum SiteLanguage {
    CZ = 'cz',
    EN = 'en',
    SK = 'sk',
}

export enum ToastType {
    FAIL = 'fail',
    SUCCESS = 'success',
}

export interface ToastData {
    message: string;
    type: ToastType;
}

/** A toast held by the store. The id is assigned on creation so the list can be keyed and removed by identity. */
export interface Toast extends ToastData {
    id: number;
}

export type ProfileProjects = import('../locales/types').Locales['sections']['projects'];

export interface ProfilePage {
    '@context': string;
    '@type': 'ProfilePage';
    url: string;
    inLanguage: string;
    mainEntity: { '@type': 'Person'; name: string; telephone: string; knowsAbout: string[] };
    hasPart: { '@type': 'CreativeWork'; name: string; url: string }[];
}
