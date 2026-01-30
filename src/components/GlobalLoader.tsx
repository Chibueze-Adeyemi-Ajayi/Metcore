import React from 'react';
import { Backdrop, CircularProgress } from '@mui/material';
import { useLoading } from '../context/LoadingContext';

const GlobalLoader: React.FC = () => {
    const { isLoading } = useLoading();

    return (
        <Backdrop
            sx={{
                color: '#fff',
                zIndex: (theme) => theme.zIndex.drawer + 1500, // Very high z-index
                backgroundColor: 'rgba(255, 255, 255, 0.5)', // Transparent white for Jira feel
            }}
            open={isLoading}
        >
            <CircularProgress color="primary" />
        </Backdrop>
    );
};

export default GlobalLoader;
