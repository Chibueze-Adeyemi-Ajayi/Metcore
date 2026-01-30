import { createTheme, PaletteMode } from '@mui/material';

const getDesignTokens = (mode: PaletteMode) => ({
    palette: {
        mode,
        ...(mode === 'light'
            ? {
                // Light Mode
                primary: {
                    main: '#0052CC', // Atlassian Blue
                    light: '#4C9AFF',
                    dark: '#0747A6',
                    contrastText: '#FFFFFF',
                },
                secondary: {
                    main: '#6554C0', // Atlassian Purple
                    light: '#8777D9',
                    dark: '#403294',
                    contrastText: '#FFFFFF',
                },
                background: {
                    default: '#F4F5F7', // Atlassian Light Gray
                    paper: '#FFFFFF',
                },
                text: {
                    primary: '#172B4D',
                    secondary: '#5E6C84',
                },
            }
            : {
                // Dark Mode
                primary: {
                    main: '#579DFF', // Lighter blue for dark mode
                    light: '#85B8FF',
                    dark: '#2684FF',
                    contrastText: '#1D2125',
                },
                secondary: {
                    main: '#8F7EE7', // Lighter purple for dark mode
                    light: '#B8ACF6',
                    dark: '#6E5DC6',
                    contrastText: '#1D2125',
                },
                background: {
                    default: '#1D2125', // Atlassian Dark Background
                    paper: '#22272B', // Slightly lighter for cards/elevation
                },
                text: {
                    primary: '#C7D1DB', // Light Gray text
                    secondary: '#8C9BAB', // Muted text
                },
            }),
        success: {
            main: mode === 'light' ? '#36B37E' : '#22A06B',
            contrastText: '#FFFFFF',
        },
        warning: {
            main: mode === 'light' ? '#FFAB00' : '#FFC400',
            contrastText: '#172B4D',
        },
        error: {
            main: mode === 'light' ? '#FF5630' : '#FF7452',
            contrastText: '#FFFFFF',
        },
        info: {
            main: '#42526E',
            contrastText: '#FFFFFF',
        },
    },
    typography: {
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif',
        h1: { fontSize: '2.5rem', fontWeight: 600 },
        h2: { fontSize: '2rem', fontWeight: 600 },
        h3: { fontSize: '1.75rem', fontWeight: 500 },
        h4: { fontSize: '1.5rem', fontWeight: 500 },
        h5: { fontSize: '1.25rem', fontWeight: 500 },
        h6: { fontSize: '1rem', fontWeight: 600 },
        button: { textTransform: 'none' as const, fontWeight: 600 },
    },
    shape: {
        borderRadius: 3,
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: 'none',
                    },
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    boxShadow: mode === 'light' ? '0px 1px 2px rgba(0, 0, 0, 0.1)' : '0px 1px 2px rgba(0, 0, 0, 0.4)',
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: mode === 'light' ? '#FFFFFF' : '#1D2125',
                    color: mode === 'light' ? '#172B4D' : '#C7D1DB',
                    backgroundImage: 'none',
                    boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.1)',
                    borderBottom: `1px solid ${mode === 'light' ? '#DFE1E6' : '#2C333A'}`,
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    border: `1px solid ${mode === 'light' ? '#DFE1E6' : '#2C333A'}`,
                    backgroundColor: mode === 'light' ? '#FFFFFF' : '#2C333A',
                },
            },
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    backgroundColor: mode === 'light' ? '#FFFFFF' : '#22272B', // Standard modal bg
                },
            },
        },
    },
});

export const getAppTheme = (mode: PaletteMode) => createTheme(getDesignTokens(mode));
