import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  Box,
  Grid,
  Paper,
  CircularProgress,
  Alert,
  TextField,
  MenuItem,
  Chip,
  Divider,
  Avatar,
  Fade,
  useTheme,
  ToggleButtonGroup,
  ToggleButton,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { Receipt as ReceiptIcon, Today, CalendarViewWeek, CalendarToday, Event, FilterAlt } from '@mui/icons-material';
import axios from 'axios';

const TransactionModal = ({ open, onClose, userId }) => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState({
    period: 'all',
    startDate: null,
    endDate: null,
  });

  const theme = useTheme();

  useEffect(() => {
    if (open && userId) {
      fetchTransactions();
    }
  }, [open, userId]);

  const fetchTransactions = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`https://localhost:7273/api/Transaction/user/${userId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` }
      });
      setTransactions(res.data);
    } catch (err) {
      setError('Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = [...transactions];
    const now = new Date();

    if (filter.period !== 'all') {
      const start = new Date(now);

      switch (filter.period) {
        case 'today':
          start.setHours(0, 0, 0, 0);
          filtered = filtered.filter(tx => new Date(tx.transactionDate) >= start);
          break;
        case 'week':
          start.setDate(now.getDate() - 7);
          filtered = filtered.filter(tx => new Date(tx.transactionDate) >= start);
          break;
        case 'month':
          start.setMonth(now.getMonth() - 1);
          filtered = filtered.filter(tx => new Date(tx.transactionDate) >= start);
          break;
        case 'year':
          start.setFullYear(now.getFullYear() - 1);
          filtered = filtered.filter(tx => new Date(tx.transactionDate) >= start);
          break;
        case 'custom':
          if (filter.startDate) {
            const customStart = new Date(filter.startDate);
            customStart.setHours(0, 0, 0, 0);
            filtered = filtered.filter(tx => new Date(tx.transactionDate) >= customStart);
          }
          if (filter.endDate) {
            const customEnd = new Date(filter.endDate);
            customEnd.setHours(23, 59, 59, 999);
            filtered = filtered.filter(tx => new Date(tx.transactionDate) <= customEnd);
          }
          break;
        default:
          break;
      }
    }

    setFilteredTransactions(filtered);
  }, [transactions, filter]);

  const handleFilterChange = (e, value) => {
    if (value !== null) {
      setFilter(prev => ({
        ...prev,
        period: value,
        ...(value !== 'custom' ? { startDate: null, endDate: null } : {})
      }));
    }
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
    }).format(value);

  const formatDate = (date) =>
    new Date(date).toLocaleString('en-ZA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      TransitionComponent={Fade}
      PaperProps={{
        sx: {
          borderRadius: 4,
          backdropFilter: 'blur(10px)',
          background: 'rgba(255, 255, 255, 0.85)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
        },
      }}
    >
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <ReceiptIcon />
          <Typography variant="h6" fontWeight={600}>
            Transaction History
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        {loading && <CircularProgress sx={{ display: 'block', mx: 'auto', my: 2 }} />}
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>
          Filter Transactions
        </Typography>
        
        <ToggleButtonGroup
          value={filter.period}
          exclusive
          onChange={handleFilterChange}
          fullWidth
          sx={{ mb: 3 }}
        >
          <ToggleButton
            value="all"
            sx={{
              textTransform: 'none',
              borderRadius: 3,
              px: 2,
              py: 1.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.5,
            }}
          >
            <FilterAlt />
            All
          </ToggleButton>
          <ToggleButton
            value="today"
            sx={{
              textTransform: 'none',
              borderRadius: 3,
              px: 2,
              py: 1.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.5,
            }}
          >
            <Today />
            Today
          </ToggleButton>
          <ToggleButton
            value="week"
            sx={{
              textTransform: 'none',
              borderRadius: 3,
              px: 2,
              py: 1.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.5,
            }}
          >
            <CalendarViewWeek />
            This Week
          </ToggleButton>
          <ToggleButton
            value="month"
            sx={{
              textTransform: 'none',
              borderRadius: 3,
              px: 2,
              py: 1.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.5,
            }}
          >
            <CalendarToday />
            This Month
          </ToggleButton>
          <ToggleButton
            value="year"
            sx={{
              textTransform: 'none',
              borderRadius: 3,
              px: 2,
              py: 1.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.5,
            }}
          >
            <Event />
            This Year
          </ToggleButton>
        </ToggleButtonGroup>

        {filter.period === 'custom' && (
          <Box mb={3}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Start Date"
                    value={filter.startDate}
                    onChange={(date) => setFilter(prev => ({ ...prev, startDate: date }))}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        size="small"
                        sx={{ borderRadius: 3 }}
                      />
                    )}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} sm={6}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="End Date"
                    value={filter.endDate}
                    onChange={(date) => setFilter(prev => ({ ...prev, endDate: date }))}
                    minDate={filter.startDate}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        size="small"
                        sx={{ borderRadius: 3 }}
                      />
                    )}
                  />
                </LocalizationProvider>
              </Grid>
            </Grid>
          </Box>
        )}

        {filteredTransactions.length === 0 && !loading ? (
          <Box textAlign="center" py={4}>
            <Typography variant="h6" color="textSecondary">
              No transactions found
            </Typography>
          </Box>
        ) : (
          filteredTransactions.map((tx, idx) => (
            <Paper
              key={tx.transactionID || idx}
              elevation={0}
              sx={{
                mb: 2,
                p: 2,
                borderRadius: 3,
                border: '1px solid',
                borderColor: theme.palette.grey[200],
                '&:hover': {
                  boxShadow: theme.shadows[2],
                },
              }}
            >
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar
                    sx={{
                      bgcolor: tx.amount > 0 ? theme.palette.success.light : theme.palette.error.light,
                      width: 40,
                      height: 40,
                    }}
                  >
                    <ReceiptIcon fontSize="small" />
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle1" fontWeight={500}>
                      {tx.description || 'Transaction'}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {formatDate(tx.transactionDate)}
                    </Typography>
                  </Box>
                </Box>
                <Box textAlign="right">
                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    color={tx.amount > 0 ? 'success.main' : 'error.main'}
                  >
                    {formatCurrency(tx.amount)}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Balance: {formatCurrency(tx.resultingBalance)}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          ))
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{
            borderRadius: 3,
            textTransform: 'none',
            borderColor: theme.palette.grey[300],
            color: theme.palette.text.primary,
            '&:hover': {
              borderColor: 'black',
              bgcolor: theme.palette.grey[100],
            },
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TransactionModal;