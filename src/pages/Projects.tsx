import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Container,
    Typography,
    Button,
    Grid,
    Card,
    CardContent,
    CardActionArea,
    Box,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Avatar,
    AvatarGroup
} from '@mui/material';
import { Add as AddIcon, Folder as FolderIcon, Logout as LogoutIcon } from '@mui/icons-material';
import api from '../api';

const Projects = () => {
    const [projects, setProjects] = useState<any[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [newProjectName, setNewProjectName] = useState('');
    const [newProjectDesc, setNewProjectDesc] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const res = await api.get('/projects');
                setProjects(res.data);
            } catch (err) {
                navigate('/login');
            }
        };
        fetchProjects();
    }, [navigate]);

    const handleCreate = async () => {
        try {
            const res = await api.post('/projects', { name: newProjectName, description: newProjectDesc });
            setProjects([...projects, res.data]);
            setShowModal(false);
            setNewProjectName('');
            setNewProjectDesc('');
        } catch (err) {
            console.error(err);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Typography variant="h4" component="h1" fontWeight="bold">
                    Your Projects
                </Typography>
                <Box display="flex" gap={2}>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => setShowModal(true)}
                    >
                        New Project
                    </Button>
                    <Button
                        variant="outlined"
                        color="inherit"
                        startIcon={<LogoutIcon />}
                        onClick={handleLogout}
                    >
                        Logout
                    </Button>
                </Box>
            </Box>

            {projects.length === 0 ? (
                <Box textAlign="center" py={8} color="text.secondary">
                    <FolderIcon sx={{ fontSize: 64, opacity: 0.5, mb: 2 }} />
                    <Typography variant="h6">No projects found. Create one to get started!</Typography>
                </Box>
            ) : (
                <Grid container spacing={3}>
                    {projects.map((p) => (
                        <Grid item xs={12} sm={6} md={4} key={p.id}>
                            <Card sx={{
                                height: '100%',
                                border: '1px solid #DFE1E6',
                                boxShadow: '0px 1px 2px rgba(9, 30, 66, 0.25)',
                                '&:hover': { boxShadow: '0px 4px 8px rgba(9, 30, 66, 0.25)' },
                                transition: 'all 0.2s'
                            }}>
                                <CardActionArea
                                    component={Link}
                                    to={`/projects/${p.id}`}
                                    sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}
                                >
                                    <CardContent>
                                        <Typography variant="h6" gutterBottom noWrap>
                                            {p.name}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{
                                            mb: 2,
                                            display: '-webkit-box',
                                            WebkitLineClamp: 3,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden'
                                        }}>
                                            {p.description || 'No description provided.'}
                                        </Typography>

                                        <Box display="flex" alignItems="center" justifyContent="space-between" mt="auto">
                                            <Typography variant="caption" color="text.secondary">
                                                {p.members?.length || 1} Member{p.members?.length !== 1 ? 's' : ''}
                                            </Typography>
                                            <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 24, height: 24, fontSize: '0.75rem' } }}>
                                                {/* Placeholder avatars since we don't have member details in list yet */}
                                                <Avatar />
                                                <Avatar />
                                            </AvatarGroup>
                                        </Box>
                                    </CardContent>
                                </CardActionArea>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            <Dialog open={showModal} onClose={() => setShowModal(false)} fullWidth maxWidth="sm">
                <DialogTitle>Create New Project</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Project Name"
                        fullWidth
                        variant="outlined"
                        value={newProjectName}
                        onChange={(e) => setNewProjectName(e.target.value)}
                        required
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Description"
                        fullWidth
                        multiline
                        rows={4}
                        variant="outlined"
                        value={newProjectDesc}
                        onChange={(e) => setNewProjectDesc(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowModal(false)} color="inherit">Cancel</Button>
                    <Button onClick={handleCreate} variant="contained">Create</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default Projects;
