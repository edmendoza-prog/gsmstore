import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import AppNotifications from './components/AppNotifications';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';

const appName = import.meta.env.VITE_APP_NAME || 'gsmstore-web';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: async (name) => {
        const page = await resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx'));

        const component = page.default;
        const existingLayout = component.layout;

        component.layout = (pageNode: ReactNode) => {
            if (existingLayout) {
                return (
                    <>
                        <AppNotifications />
                        {existingLayout(pageNode)}
                    </>
                );
            }

            return (
                <>
                    <AppNotifications />
                    {pageNode}
                </>
            );
        };

        return page;
    },
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
    progress: {
        color: '#4B5563',
    },
});
