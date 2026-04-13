/**
 * actions.js
 * Handles all chatbot actions received from the backend.
 * 
 * Updated to use navigateTo(tab, step) for atomic state changes.
 */

export function executeActions(actions, navigateTo, setUserData, handleTransaction) {
    if (!actions || actions.length === 0) return;

    actions.forEach(action => {
        const { type, data } = action;

        switch (type) {

            case 'NAVIGATE': {
                const targetMap = {
                    // ── Recharge parcours ──────────────────────────
                    'Recharge':         () => navigateTo('Recharge', 1),
                    'Pass':             () => navigateTo('Recharge', 2),
                    'Montant':          () => navigateTo('Recharge', 3),
                    'PaiementRecharge': () => navigateTo('Recharge', 4),

                    // ── Facture parcours ───────────────────────────
                    'Facture':          () => navigateTo('Facture', 1),
                    'PaiementFacture':  () => navigateTo('Facture', 2),

                    // ── Common ─────────────────────────────────────
                    'Accueil':          () => navigateTo('Accueil', 1),
                    'Boutique':         () => navigateTo('Boutique', 1),
                    'Fibre':            () => navigateTo('Fibre', 1),
                    'Confirmation':     () => handleTransaction(),
                };
                const navFn = targetMap[data?.target];
                if (navFn) {
                    navFn();
                } else {
                    console.warn('[actions.js] Unknown NAVIGATE target:', data?.target);
                }
                break;
            }

            case 'SET_FIELDS':
                // Merge incoming fields
                setUserData(prev => ({
                    ...prev,
                    ...(data.num     !== undefined ? { num:     data.num }             : {}),
                    ...(data.montant !== undefined ? { montant: String(data.montant) } : {}),
                    ...(data.pass    !== undefined ? { pass:    data.pass }            : {}),
                    ...(data.email   !== undefined ? { email:   data.email }           : {}),
                }));
                break;

            case 'CONFIRM_PAYMENT':
                handleTransaction();
                break;

            default:
                console.warn('[actions.js] Unknown action type:', type);
        }
    });
}
