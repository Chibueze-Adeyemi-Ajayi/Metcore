import { useEffect, useState, useMemo } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import {
    Container,
    Grid,
    Paper,
    Typography,
    Button,
    Card,
    CardContent,
    Box,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Select,
    InputLabel,
    FormControl,
    IconButton,
    Avatar,
    Menu,
    useTheme
} from '@mui/material';
import {
    Add as AddIcon,
    ArrowBack as ArrowBackIcon,
    PersonAdd as PersonAddIcon,
    FilterList as FilterListIcon,
    Sort as SortIcon,
    Edit as EditIcon
} from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import api from '../api';

const ProjectDetail = () => {
    const { projectId } = useParams();
    const theme = useTheme();
    const [tasks, setTasks] = useState<any[]>([]);
    const [members, setMembers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [showMemberModal, setShowMemberModal] = useState(false);

    // Filter & Sort State
    const [filterStatus, setFilterStatus] = useState<string>('ALL');
    const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc'); // 'desc' = Newest first

    // Edit Task State
    const [editingTask, setEditingTask] = useState<any | null>(null);

    // Task Form IDs
    const [taskTitle, setTaskTitle] = useState('');
    const [taskDesc, setTaskDesc] = useState('');
    const [taskStatus, setTaskStatus] = useState('TODO');
    const [assignedToId, setAssignedToId] = useState<string>('');

    // Member Form
    const [memberEmail, setMemberEmail] = useState('');
    const [memberMsg, setMemberMsg] = useState('');
    const [memberStatus, setMemberStatus] = useState<'success' | 'error' | null>(null);

    useEffect(() => {
        fetchData();
    }, [projectId]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [tasksRes, membersRes] = await Promise.all([
                api.get(`/projects/${projectId}/tasks?sort=desc`),
                api.get(`/projects/${projectId}/members`)
            ]);
            setTasks(tasksRes.data);
            setMembers(membersRes.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const fetchTasks = async () => {
        try {
            const res = await api.get(`/projects/${projectId}/tasks?sort=desc`);
            setTasks(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreateOrUpdateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                title: taskTitle,
                description: taskDesc,
                status: taskStatus,
                assignedToId: assignedToId || null
            };

            if (editingTask) {
                await api.patch(`/tasks/${editingTask.id}`, payload);
                fetchTasks(); // Refresh to get populated assignee data
            } else {
                await api.post(`/projects/${projectId}/tasks`, payload);
                fetchTasks();
            }
            closeTaskModal();
        } catch (err) {
            console.error(err);
        }
    };

    const openCreateModal = () => {
        setEditingTask(null);
        setTaskTitle('');
        setTaskDesc('');
        setTaskStatus('TODO');
        setAssignedToId('');
        setShowTaskModal(true);
    };

    const openEditModal = (task: any) => {
        setEditingTask(task);
        setTaskTitle(task.title);
        setTaskDesc(task.description || '');
        setTaskStatus(task.status);
        setAssignedToId(task.assignedToId || '');
        setShowTaskModal(true);
    };

    const closeTaskModal = () => {
        setShowTaskModal(false);
        setEditingTask(null);
        setTaskTitle('');
        setTaskDesc('');
        setTaskStatus('TODO');
        setAssignedToId('');
    };

    const handleUpdateStatus = async (taskId: string, newStatus: string) => {
        try {
            // Optimistic update
            const updatedTasks = tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t);
            setTasks(updatedTasks);

            await api.patch(`/tasks/${taskId}`, { status: newStatus });
        } catch (err) {
            console.error(err);
            fetchTasks(); // Revert on error
        }
    };

    const handleDragEnd = (result: DropResult) => {
        const { destination, source, draggableId } = result;

        if (!destination) return;

        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        ) {
            return;
        }

        const newStatus = destination.droppableId;
        const taskId = draggableId;
        const task = tasks.find(t => t.id === taskId);

        if (task && task.status !== newStatus) {
            handleUpdateStatus(taskId, newStatus);
        }
    };

    const handleAddMember = async () => {
        try {
            const res = await api.post(`/projects/${projectId}/members`, { email: memberEmail });
            setMemberMsg('Member added successfully!');
            setMemberStatus('success');
            setMemberEmail('');

            // Add to members list if returned
            if (res.data.user) {
                setMembers(prev => [...prev, res.data.user]);
            }

            setTimeout(() => {
                setMemberMsg('');
                setMemberStatus(null);
                setShowMemberModal(false);
            }, 1500);
        } catch (err: any) {
            setMemberMsg(err.response?.data?.error || 'Failed to add member');
            setMemberStatus('error');
        }
    };

    const processedTasks = useMemo(() => {
        let filtered = [...tasks];

        // Filter
        if (filterStatus !== 'ALL') {
            filtered = filtered.filter(t => t.status === filterStatus);
        }

        // Sort
        filtered.sort((a, b) => {
            const dateA = new Date(a.createdAt).getTime();
            const dateB = new Date(b.createdAt).getTime();
            return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
        });

        return filtered;
    }, [tasks, filterStatus, sortOrder]);

    const groupedTasks = {
        TODO: processedTasks.filter(t => t.status === 'TODO'),
        IN_PROGRESS: processedTasks.filter(t => t.status === 'IN_PROGRESS'),
        DONE: processedTasks.filter(t => t.status === 'DONE'),
    };

    const statusColors: Record<string, "default" | "warning" | "success" | "primary" | "secondary" | "error" | "info"> = {
        TODO: 'default',
        IN_PROGRESS: 'warning',
        DONE: 'success'
    };

    if (loading) return (
        <Container sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <Typography>Loading project board...</Typography>
        </Container>
    );

    return (
        <Container maxWidth="xl" sx={{ py: 4, height: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4} flexWrap="wrap" gap={2}>
                <Box display="flex" alignItems="center" gap={2}>
                    <IconButton component={RouterLink} to="/projects" edge="start">
                        <ArrowBackIcon />
                    </IconButton>
                    <Typography variant="h4" component="h1" fontWeight="bold">Project Board</Typography>
                </Box>
                <Box display="flex" gap={2} alignItems="center">
                    {/* Filter & Sort Controls */}
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={filterStatus}
                            label="Status"
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <MenuItem value="ALL">All Statuses</MenuItem>
                            <MenuItem value="TODO">To Do</MenuItem>
                            <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                            <MenuItem value="DONE">Done</MenuItem>
                        </Select>
                    </FormControl>

                    <FormControl size="small" sx={{ minWidth: 120 }}>
                        <InputLabel>Sort By</InputLabel>
                        <Select
                            value={sortOrder}
                            label="Sort By"
                            onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                        >
                            <MenuItem value="desc">Newest First</MenuItem>
                            <MenuItem value="asc">Oldest First</MenuItem>
                        </Select>
                    </FormControl>

                    <Button
                        variant="outlined"
                        startIcon={<PersonAddIcon />}
                        onClick={() => setShowMemberModal(true)}
                    >
                        Add Member
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={openCreateModal}
                    >
                        New Task
                    </Button>
                </Box>
            </Box>

            {/* Board */}
            <DragDropContext onDragEnd={handleDragEnd}>
                <Grid container spacing={3} sx={{ flexGrow: 1, overflow: 'hidden' }}>
                    {['TODO', 'IN_PROGRESS', 'DONE'].map(status => (
                        <Grid item xs={12} md={4} key={status} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 2,
                                    flexGrow: 1,
                                    bgcolor: theme.palette.mode === 'dark' ? '#161A1D' : '#EBECF0',
                                    borderRadius: 1.5,
                                    display: 'flex',
                                    flexDirection: 'column'
                                }}
                            >
                                <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                                    <Typography variant="h6" fontWeight="bold">
                                        {status.replace('_', ' ')}
                                    </Typography>
                                    <Chip
                                        label={groupedTasks[status as keyof typeof groupedTasks].length}
                                        size="small"
                                        color={statusColors[status] || 'default'}
                                    />
                                </Box>

                                <Droppable droppableId={status}>
                                    {(provided, snapshot) => (
                                        <Box
                                            ref={provided.innerRef}
                                            {...provided.droppableProps}
                                            sx={{
                                                overflowY: 'auto',
                                                flexGrow: 1,
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: 2,
                                                pr: 1,
                                                minHeight: '100px',
                                                transition: 'background-color 0.2s ease',
                                                bgcolor: snapshot.isDraggingOver
                                                    ? (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)')
                                                    : 'transparent'
                                            }}
                                        >
                                            {groupedTasks[status as keyof typeof groupedTasks].map((task: any, index: number) => (
                                                <Draggable key={task.id} draggableId={task.id} index={index}>
                                                    {(provided, snapshot) => (
                                                        <Card
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                            elevation={snapshot.isDragging ? 3 : 0}
                                                            sx={{
                                                                bgcolor: 'background.paper',
                                                                boxShadow: theme.shadows[1],
                                                                transition: 'background 0.1s ease',
                                                                '&:hover': {
                                                                    bgcolor: theme.palette.action.hover
                                                                },
                                                                ...provided.draggableProps.style
                                                            }}
                                                        >
                                                            <CardContent sx={{ pb: '16px !important' }}>
                                                                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                                                                    <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ flex: 1 }}>
                                                                        {task.title}
                                                                    </Typography>
                                                                    <IconButton
                                                                        size="small"
                                                                        onClick={() => openEditModal(task)}
                                                                        sx={{ ml: 1, mt: -0.5 }}
                                                                    >
                                                                        <EditIcon fontSize="small" />
                                                                    </IconButton>
                                                                </Box>
                                                                <Typography variant="body2" color="text.secondary" paragraph sx={{ mb: 2, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                                    {task.description}
                                                                </Typography>
                                                                <Box display="flex" justifyContent="space-between" alignItems="center">
                                                                    <Box display="flex" alignItems="center" gap={1}>
                                                                        <Avatar sx={{ width: 24, height: 24, fontSize: '0.75rem', bgcolor: theme.palette.primary.main }}>
                                                                            {task.assignedTo?.name?.[0] || '?'}
                                                                        </Avatar>
                                                                        <Typography variant="caption" color="text.secondary">
                                                                            {task.assignedTo?.name || 'Unassigned'}
                                                                        </Typography>
                                                                    </Box>
                                                                </Box>
                                                            </CardContent>
                                                        </Card>
                                                    )}
                                                </Draggable>
                                            ))}
                                            {provided.placeholder}
                                        </Box>
                                    )}
                                </Droppable>
                            </Paper>
                        </Grid>
                    ))}
                </Grid>
            </DragDropContext>

            {/* Task Create/Edit Modal */}
            <Dialog open={showTaskModal} onClose={closeTaskModal} fullWidth maxWidth="sm">
                <DialogTitle>{editingTask ? 'Edit Task' : 'New Task'}</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Title"
                        fullWidth
                        required
                        variant="outlined"
                        value={taskTitle}
                        onChange={e => setTaskTitle(e.target.value)}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Description"
                        fullWidth
                        multiline
                        rows={4}
                        variant="outlined"
                        value={taskDesc}
                        onChange={e => setTaskDesc(e.target.value)}
                        sx={{ mb: 2 }}
                    />
                    <Grid container spacing={2}>
                        <Grid item xs={6}>
                            <FormControl fullWidth margin="dense">
                                <InputLabel>Status</InputLabel>
                                <Select
                                    value={taskStatus}
                                    label="Status"
                                    onChange={(e) => setTaskStatus(e.target.value)}
                                >
                                    <MenuItem value="TODO">To Do</MenuItem>
                                    <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                                    <MenuItem value="DONE">Done</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={6}>
                            <FormControl fullWidth margin="dense">
                                <InputLabel>Assign To</InputLabel>
                                <Select
                                    value={assignedToId}
                                    label="Assign To"
                                    onChange={(e) => setAssignedToId(e.target.value)}
                                >
                                    <MenuItem value=""><em>Unassigned</em></MenuItem>
                                    {members.map(member => (
                                        <MenuItem key={member.id} value={member.id}>
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <Avatar sx={{ width: 20, height: 20, fontSize: '0.6rem' }}>{member.name[0]}</Avatar>
                                                {member.name}
                                            </Box>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={closeTaskModal} color="inherit">Cancel</Button>
                    <Button onClick={handleCreateOrUpdateTask} variant="contained">
                        {editingTask ? 'Save Changes' : 'Create'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Member Modal */}
            <Dialog open={showMemberModal} onClose={() => setShowMemberModal(false)} fullWidth maxWidth="xs">
                <DialogTitle>Add Member</DialogTitle>
                <DialogContent>
                    {memberMsg && (
                        <Typography color={memberStatus === 'success' ? 'success.main' : 'error.main'} variant="body2" mb={2}>
                            {memberMsg}
                        </Typography>
                    )}
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Member Email"
                        type="email"
                        fullWidth
                        variant="outlined"
                        value={memberEmail}
                        onChange={e => setMemberEmail(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowMemberModal(false)} color="inherit">Close</Button>
                    <Button onClick={handleAddMember} variant="contained">Add</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default ProjectDetail;
