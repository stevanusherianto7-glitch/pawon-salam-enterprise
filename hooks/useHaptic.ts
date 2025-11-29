import { useCallback } from 'react';

export const useHaptic = () => {
    const trigger = useCallback((pattern: number | number[] = 10) => {
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
            navigator.vibrate(pattern);
        }
    }, []);

    const success = useCallback(() => {
        trigger([10, 30, 10]);
    }, [trigger]);

    const error = useCallback(() => {
        trigger([50, 100, 50]);
    }, [trigger]);

    return { trigger, success, error };
};
