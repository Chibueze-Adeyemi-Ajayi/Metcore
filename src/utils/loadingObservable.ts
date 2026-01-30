type Listener = (isLoading: boolean) => void;

let isLoading = false;
let activeRequests = 0;
const listeners: Set<Listener> = new Set();

export const loadingObservable = {
    subscribe: (listener: Listener) => {
        listeners.add(listener);
        listener(isLoading); // Initial emit
        return () => listeners.delete(listener);
    },
    startLoading: () => {
        if (activeRequests === 0) {
            isLoading = true;
            notify();
        }
        activeRequests++;
    },
    stopLoading: () => {
        activeRequests--;
        if (activeRequests <= 0) {
            activeRequests = 0;
            isLoading = false;
            notify();
        }
    },
};

function notify() {
    listeners.forEach((listener) => listener(isLoading));
}
