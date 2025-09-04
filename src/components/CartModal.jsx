import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Typography,
  Alert,
  CircularProgress,
  Avatar,
  Box,
  IconButton,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormLabel,
  Fade,
  useTheme,
} from '@mui/material';
import { Add, Remove, Delete, ShoppingCart } from '@mui/icons-material';
import { getCart, removeFromCart, updateCartItem, checkoutCart } from '../api/cart';
import { ToggleButtonGroup, ToggleButton } from '@mui/material';
import { Storefront, LocalShipping } from '@mui/icons-material';

const CartModal = ({ open, onClose, userId, onBalanceUpdate }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [orderType, setOrderType] = useState('pickup');

  const theme = useTheme();

  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  useEffect(() => {
    if (open && userId) fetchCart();
  }, [open, userId]);

  const fetchCart = async () => {
    setLoading(true);
    setError('');
    try {
      const cart = await getCart(userId);
      setCartItems(cart.items || []);
    } catch {
      setError('Failed to load cart items.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (cartItemID) => {
    setLoading(true);
    setError('');
    try {
      await removeFromCart(cartItemID);
      await fetchCart();
    } catch {
      setError('Failed to remove item.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = async (cartItemID, newQty) => {
    if (newQty < 1) return;
    setLoading(true);
    setError('');
    try {
      await updateCartItem(cartItemID, { quantity: newQty });
      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.cartItemID === cartItemID
            ? { ...item, quantity: newQty, subtotal: item.price * newQty }
            : item
        )
      );
    } catch {
      setError('Failed to update quantity.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await checkoutCart(userId, {
        OrderType: orderType,
        Description: 'Purchase checkout',
      });
      setSuccess('Checkout successful!');
      await fetchCart();
      if (onBalanceUpdate) onBalanceUpdate();
    } catch (err) {
      setError(err.response?.data?.message || 'Oops! Please check your balance and try again.');
      console.error('Checkout error:', err);
    } finally {
      setLoading(false);
    }
  };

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
          <ShoppingCart />
          <Typography variant="h6" fontWeight={600}>
            Your Shopping Cart
          </Typography>
        </Box>
      </DialogTitle>
      <DialogContent>
        {loading && <CircularProgress sx={{ display: 'block', mx: 'auto', my: 2 }} />}
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>
  Select Order Type
</Typography>
<ToggleButtonGroup
  value={orderType}
  exclusive
  onChange={(e, value) => value && setOrderType(value)}
  fullWidth
  sx={{ mb: 3 }}
>
  <ToggleButton
    value="pickup"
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
    <Storefront />
    Pickup
  </ToggleButton>
  <ToggleButton
    value="delivery"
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
    <LocalShipping />
    Delivery
  </ToggleButton>
</ToggleButtonGroup>

        {(!cartItems || cartItems.length === 0) && !loading ? (
          <Box textAlign="center" py={4}>
            <Typography variant="h6" color="textSecondary">
              Your cart is empty
            </Typography>
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Product</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Quantity</TableCell>
                <TableCell>Subtotal</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {cartItems.map((item) => (
                <TableRow key={item.cartItemID} hover>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      <Avatar
                        src={item.imageURL || '/fallback.jpg'}
                        alt={item.productName}
                        sx={{ width: 56, height: 56, mr: 2, borderRadius: 2 }}
                      />
                      <Typography>{item.productName}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>R{item.price.toFixed(2)}</TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      <IconButton
                        size="small"
                        onClick={() => handleQuantityChange(item.cartItemID, item.quantity - 1)}
                        disabled={item.quantity <= 1 || loading}
                      >
                        <Remove fontSize="small" />
                      </IconButton>
                      <Typography sx={{ mx: 1 }}>{item.quantity}</Typography>
                      <IconButton
                        size="small"
                        onClick={() => handleQuantityChange(item.cartItemID, item.quantity + 1)}
                        disabled={loading}
                      >
                        <Add fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell>R{item.subtotal.toFixed(2)}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      color="error"
                      onClick={() => handleRemove(item.cartItemID)}
                      disabled={loading}
                    >
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={3} align="right" sx={{ fontWeight: 'bold' }}>
                  Total:
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>
                  R{cartTotal.toFixed(2)}
                </TableCell>
                <TableCell />
              </TableRow>
            </TableBody>
          </Table>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button
          onClick={onClose}
          disabled={loading}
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
          Continue Shopping
        </Button>
        <Button
          onClick={handleCheckout}
          variant="contained"
          size="large"
          disabled={loading || !cartItems.length}
          sx={{
            borderRadius: 3,
            textTransform: 'none',
            bgcolor: '#c4a484',
            '&:hover': {
              bgcolor: '#b18b6b',
            },
          }}
        >
          Proceed to Checkout
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CartModal;
