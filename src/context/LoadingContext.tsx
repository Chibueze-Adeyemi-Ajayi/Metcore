import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { loadingObservable } from '../utils/loadingObservable';

interface LoadingContextType {
    isLoading: boolean;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

export const LoadingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const unsubscribe = loadingObservable.subscribe((loadingState) => {
            setIsLoading(loadingState);
        });
        return () => {
            unsubscribe();
        };
    }, []);

    return (
        <LoadingContext.Provider value={{ isLoading }}>
            {children}
        </LoadingContext.Provider>
    );
};

export const useLoading = () => {
    const context = useContext(LoadingContext);
    if (!context) {
        throw new Error('useLoading must be used within a LoadingProvider');
    }
    return context;
};
