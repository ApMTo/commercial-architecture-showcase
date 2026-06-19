import type { TranslationDictionary } from './types';

export const GLOBAL_TRANSLATIONS: Record<string, TranslationDictionary> = {
  de: {
    app: {
      title: 'Stadtportal',
      subtitle: 'Kommunale Datenplattform',
    },
    nav: {
      home: 'Startseite',
      dashboards: 'Dashboards',
      dataCatalog: 'Datenkatalog',
      digitalTwin: 'Digitaler Zwilling',
      userManagement: 'Benutzerverwaltung',
    },
    auth: {
      login: 'Anmelden',
      logout: 'Abmelden',
      role: 'Rolle',
    },
    home: {
      welcome: 'Willkommen im Stadtportal',
      description: 'Zentrale Plattform für städtische Daten und Dienste.',
    },
    errors: {
      forbidden: 'Zugriff verweigert',
      notFound: 'Seite nicht gefunden',
      loginRequired: 'Anmeldung erforderlich',
    },
    actions: {
      save: 'Speichern',
      cancel: 'Abbrechen',
      export: 'Exportieren',
    },
  },
  en: {
    app: {
      title: 'City Portal',
      subtitle: 'Municipal Data Platform',
    },
    nav: {
      home: 'Home',
      dashboards: 'Dashboards',
      dataCatalog: 'Data Catalog',
      digitalTwin: 'Digital Twin',
      userManagement: 'User Management',
    },
    auth: {
      login: 'Sign in',
      logout: 'Sign out',
      role: 'Role',
    },
    home: {
      welcome: 'Welcome to the City Portal',
      description: 'Central platform for municipal data and services.',
    },
    errors: {
      forbidden: 'Access denied',
      notFound: 'Page not found',
      loginRequired: 'Login required',
    },
    actions: {
      save: 'Save',
      cancel: 'Cancel',
      export: 'Export',
    },
  },
};

export const TENANT_TRANSLATION_OVERRIDES: Record<string, Record<string, TranslationDictionary>> = {
  berlin: {
    de: {
      app: {
        title: 'Berlin Smart City',
        subtitle: 'Datenplattform der Hauptstadt',
      },
      home: {
        welcome: 'Willkommen in Berlin',
        description: 'Smart-City-Daten und urbane Services für Berlin.',
      },
    },
    en: {
      app: {
        title: 'Berlin Smart City',
        subtitle: 'Capital City Data Platform',
      },
      home: {
        welcome: 'Welcome to Berlin',
        description: 'Smart city data and urban services for Berlin.',
      },
    },
  },
  munich: {
    de: {
      app: {
        title: 'München Digital',
        subtitle: 'Bayerische Metropolregion',
      },
      home: {
        welcome: 'Servus in München',
      },
    },
  },
  hamburg: {
    de: {
      app: {
        title: 'Hamburg Connect',
        subtitle: 'Hafenstadt Digital',
      },
      nav: {
        userManagement: 'Nutzerverwaltung (deaktiviert)',
      },
    },
  },
};
