/**
 * actions.js
 * Handles all chatbot actions received from the backend.
 * Called after every bot message that contains an actions array.
 */

/**
 * Executes a list of actions from the chatbot backend.
 * @param {Array}    actions       - List of action objects from API response
 * @param {Function} setCurrentTab - Function to navigate to a tab
 * @param {Function} setUserData   - Function to pre-fill form fields
 * @param {Function} setCurrentStep- Function to set the form step
 * @param {Function} handleTransaction - Function to trigger payment success
 */
export function executeActions(actions, setCurrentTab, setUserData, setCurrentStep, handleTransaction) {
    if (!actions || actions.length === 0) return;

    actions.forEach(action => {
        const { type, data } = action;

        switch (type) {

            case 'NAVIGATE':
                // Map target names to app tabs or steps
                const targetMap = {
                    'Recharge':    () => { setCurrentTab('Recharge'); setCurrentStep(1); },
                    'Pass':        () => { setCurrentTab('Recharge'); setCurrentStep(2); },
                    'Montant':     () => { setCurrentTab('Recharge'); setCurrentStep(3); },
                    'Paiement':    () => { setCurrentTab('Recharge'); setCurrentStep(5); },
                    'Facture':     () => setCurrentTab('Facture'),
                    'Accueil':     () => setCurrentTab('Accueil'),
                    'Boutique':    () => setCurrentTab('Boutique'),
                    'Fibre':       () => setCurrentTab('Fibre'),
                    'Confirmation':() => handleTransaction(),
                };
                const navFn = targetMap[data?.target];
                if (navFn) navFn();
                break;

            case 'SET_FIELDS':
                // Merge incoming fields with existing form data
                setUserData(prev => ({
                    ...prev,
                    ...(data.num     ? { num:     data.num }             : {}),
                    ...(data.montant ? { montant: String(data.montant) } : {}),
                    ...(data.pass    ? { pass:    data.pass }            : {}),
                    ...(data.email   ? { email:   data.email }           : {}),
                }));
                if (data.step !== undefined) {
                    setCurrentStep(data.step);
                }
                break;

            case 'CONFIRM_PAYMENT':
                handleTransaction();
                break;

            default:
                console.warn('[actions.js] Unknown action type:', type);
        }
    });
}
