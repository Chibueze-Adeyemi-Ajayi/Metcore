import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
    Container,
    // Card,
    // CardContent,
    Typography,
    TextField,
    Button,
    Link,
    Box,
    Alert,
    InputAdornment,
    IconButton
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import api from '../api';

const Register = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const requirements = [
        { label: "At least 6 characters", test: (p: string) => p.length >= 6 },
        { label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
        { label: "One lowercase letter", test: (p: string) => /[a-z]/.test(p) },
        { label: "One number", test: (p: string) => /[0-9]/.test(p) },
        { label: "One special character", test: (p: string) => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
    ];

    const isPasswordValid = requirements.every(req => req.test(password));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!isPasswordValid) {
            setError("Please fulfill all password requirements.");
            return;
        }

        try {
            const res = await api.post('/auth/register', { email, password, name });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            navigate('/projects');
        } catch (err: any) {
            // Zod error array or string
            const msg = Array.isArray(err.response?.data?.error)
                ? err.response.data.error.map((e: any) => e.message).join(', ')
                : err.response?.data?.error || 'Registration failed';
            setError(msg);
        }
    };

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'background.default'
        }}>
            <Container maxWidth="xs">
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, p: 4, textAlign: 'center' }}>
                    <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                        Mini Linear
                    </Typography>
                    <Typography variant="h5" component="h2" fontWeight="600" sx={{ mb: 2 }}>
                        Sign up for your account
                    </Typography>

                    {error && <Alert severity="error">{error}</Alert>}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <TextField
                            label="Full Name"
                            type="text"
                            fullWidth
                            size="medium"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            variant="outlined"
                            placeholder="Enter full name"
                            autoComplete="name"
                        />
                        <TextField
                            label="Email"
                            type="email"
                            fullWidth
                            size="medium"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            variant="outlined"
                            placeholder="Enter email address"
                            autoComplete="email"
                        />
                        <Box>
                            <TextField
                                label="Password"
                                type={showPassword ? 'text' : 'password'}
                                fullWidth
                                size="medium"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                variant="outlined"
                                placeholder="Create a password"
                                autoComplete="new-password"
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                aria-label="toggle password visibility"
                                                onClick={() => setShowPassword(!showPassword)}
                                                edge="end"
                                            >
                                                {showPassword ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    )
                                }}
                            />
                            {/* Password Requirements Visualization */}
                            {password && (
                                <Box sx={{ mt: 1, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                    {requirements.map((req, index) => {
                                        const met = req.test(password);
                                        return (
                                            <Typography
                                                key={index}
                                                variant="caption"
                                                color={met ? 'success.main' : 'text.secondary'}
                                                sx={{ display: 'flex', alignItems: 'center', opacity: met ? 1 : 0.7 }}
                                            >
                                                <span style={{ marginRight: 6 }}>{met ? '✓' : '•'}</span>
                                                {req.label}
                                            </Typography>
                                        );
                                    })}
                                </Box>
                            )}
                        </Box>

                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            size="large"
                            fullWidth
                            disableElevation
                            disabled={!isPasswordValid}
                            sx={{ py: 1.5, fontWeight: 'bold' }}
                        >
                            Sign Up
                        </Button>
                    </form>

                    <Box textAlign="center" mt={2}>
                        <Typography variant="body2" color="text.secondary">
                            Already have an account?{' '}
                            <Link component={RouterLink} to="/login" color="primary" underline="hover" fontWeight="medium">
                                Log in
                            </Link>
                        </Typography>
                    </Box>
                </Box>
            </Container>
        </Box>
    );
};

export default Register;
