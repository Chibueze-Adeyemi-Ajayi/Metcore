import React, { useMemo } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider, CssBaseline, useMediaQuery } from '@mui/material'
import { getAppTheme } from './theme.tsx'
import { LoadingProvider } from './context/LoadingContext.tsx'
import GlobalLoader from './components/GlobalLoader.tsx'

function Main() {
    const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');

    const theme = useMemo(
        () => getAppTheme(prefersDarkMode ? 'dark' : 'light'),
        [prefersDarkMode],
    );

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <GlobalLoader />
            <App />
        </ThemeProvider>
    );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <BrowserRouter>
            <LoadingProvider>
                <Main />
            </LoadingProvider>
        </BrowserRouter>
    </React.StrictMode>,
)
