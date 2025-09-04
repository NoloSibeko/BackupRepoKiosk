import React, { useState, useEffect } from 'react';
import {
  Modal,
  Box,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Alert,
  Fade,
} from '@mui/material';
import { AccountBalanceWallet } from '@mui/icons-material';
import axios from 'axios';
import { getCurrentUserId } from '../api/auth';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 420,
  backdropFilter: 'blur(10px)',
  bgcolor: 'rgba(255, 255, 255, 0.88)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
  borderRadius: '16px',
  p: 4,
};

const WalletModal = ({ open, onClose, onBalanceUpdate }) => {
  const [amount, setAmount] = useState('');
  const [balance, setBalance] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const userId = getCurrentUserId();

  useEffect(() => {
    if (open && userId) fetchBalance();
  }, [open, userId]);

  const fetchBalance = async () => {
    try {
      const token = localStorage.getItem('jwtToken');
      const response = await axios.get(
        `https://localhost:7273/api/Wallet/${userId}/Balance`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setBalance(response.data.balance);
      onBalanceUpdate?.(response.data.balance);
    } catch (err) {
      console.error('Error fetching balance:', err);
      setError('Failed to fetch wallet balance.');
    }
  };

  const handleAddFunds = async () => {
    if (!userId) {
      setError('User is not logged in. Please log in again.');
      return;
    }

    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      const token = localStorage.getItem('jwtToken');
      const response = await axios.post(
        `https://localhost:7273/api/Wallet/${userId}/AddFunds`,
        {
          userId: Number(userId),
          amount: Number(amount),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      setBalance(response.data.newBalance);
      setSuccess(`Successfully added R${Number(amount).toFixed(2)} to your wallet!`);
      setAmount('');
      onBalanceUpdate?.(response.data.newBalance);
    } catch (err) {
      console.error('Error adding funds:', err);
      setError(err.response?.data?.message || err.message || 'Failed to add funds.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} closeAfterTransition>
      <Fade in={open}>
        <Box sx={style}>
          <Box display="flex" alignItems="center" gap={1} mb={1}>
            <AccountBalanceWallet sx={{ fontSize: 32, color: '#000000' }} />
            <Typography variant="h5" sx={{ fontWeight: 600, color: '#000000' }}>
              Wallet Balance
            </Typography>
          </Box>

          <Typography variant="h6" sx={{ mb: 3, color: '#000000' }}>
            R{typeof balance === 'number' ? balance.toFixed(2) : 'Loading...'}
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2, fontSize: '0.875rem' }}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 2, fontSize: '0.875rem' }}>
              {success}
            </Alert>
          )}

          <TextField
  fullWidth
  label="Amount to Add (R)"
  type="number"
  inputProps={{ min: "0.0", step: "10" }}
  value={amount}
  onChange={(e) => setAmount(e.target.value)}
  disabled={isLoading || success}
  sx={{
    mb: 3,
    bgcolor: '#fff',
    borderRadius: 2,
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
      '& fieldset': {
        borderColor: '#ccc',
      },
      '&:hover fieldset': {
        borderColor: '#888',
      },
      '&.Mui-focused fieldset': {
        borderColor: '#000', // Black border on focus
        borderWidth: '2px',
      },
    },
    '& .MuiInputLabel-root': {
      color: '#000000', 
      '&.Mui-focused': {
        color: '#00000', 
      },
    },
  }}
/>


          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <Button
              onClick={onClose}
              disabled={isLoading}
              variant="outlined"
              sx={{
                borderRadius: 8,
                textTransform: 'none',
                color: '#5d4037',
                borderColor: '#d7ccc8',
                '&:hover': {
                  borderColor: 'black',
                  bgcolor: '#f5f5f5',
                },
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddFunds}
              disabled={!amount || isLoading || success}
              variant="contained"
              sx={{
                borderRadius: 8,
                textTransform: 'none',
                bgcolor: '#c4a484',
                color: '#fff',
                '&:hover': {
                  bgcolor: '#b18b6b',
                },
              }}
            >
              {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Add Funds'}
            </Button>
          </Box>
        </Box>
      </Fade>
    </Modal>
  );
};

export default WalletModal;
