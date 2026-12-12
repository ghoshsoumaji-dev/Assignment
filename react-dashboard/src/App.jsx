import React, { useState, useMemo } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
} from '@mui/material';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const INITIAL_ORDERS = [
  { id: 'ORD-1001', customer: 'Aarav Sen', category: 'Electronics', amount: 24500, items: 2, status: 'Completed', date: '2026-12-01' },
  { id: 'ORD-1002', customer: 'Priya Das', category: 'Clothing', amount: 4200, items: 3, status: 'Processing', date: '2026-12-02' },
  { id: 'ORD-1003', customer: 'Rohan Roy', category: 'Fitness', amount: 8900, items: 1, status: 'Completed', date: '2026-12-03' },
  { id: 'ORD-1004', customer: 'Sneha Paul', category: 'Home', amount: 6100, items: 2, status: 'Pending', date: '2026-12-04' },
  { id: 'ORD-1005', customer: 'Vikram Bose', category: 'Electronics', amount: 31000, items: 1, status: 'Completed', date: '2026-12-05' },
  { id: 'ORD-1006', customer: 'Ananya Dey', category: 'Clothing', amount: 2800, items: 2, status: 'Cancelled', date: '2026-12-06' },
  { id: 'ORD-1007', customer: 'Kabir Mitra', category: 'Fitness', amount: 5400, items: 2, status: 'Processing', date: '2026-12-07' },
  { id: 'ORD-1008', customer: 'Meera Ghosh', category: 'Home', amount: 11200, items: 4, status: 'Completed', date: '2026-12-08' },
  { id: 'ORD-1009', customer: 'Arjun Saha', category: 'Electronics', amount: 18500, items: 1, status: 'Pending', date: '2026-12-10' },
  { id: 'ORD-1010', customer: 'Diya Kar', category: 'Clothing', amount: 3600, items: 2, status: 'Completed', date: '2026-12-12' },
];

const STATUS_COLORS = {
  Completed: '#16a34a',
  Processing: '#2563eb',
  Pending: '#f59e0b',
  Cancelled: '#ef4444',
};

const STATUS_CHIP_COLOR = {
  Completed: 'success',
  Processing: 'info',
  Pending: 'warning',
  Cancelled: 'error',
};

export default function App() {
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-12');

  const filteredOrders = useMemo(() => {
    return INITIAL_ORDERS.filter((order) => {
      const matchCategory = category === 'All' || order.category === category;
      const matchStatus = status === 'All' || order.status === status;
      const matchStart = !startDate || order.date >= startDate;
      const matchEnd = !endDate || order.date <= endDate;
      return matchCategory && matchStatus && matchStart && matchEnd;
    });
  }, [category, status, startDate, endDate]);

  // KPI Metrics
  const totalRevenue = filteredOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.amount, 0);

  const totalSales = filteredOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.items, 0);

  const totalOrders = filteredOrders.length;
  const totalCustomers = new Set(filteredOrders.map((o) => o.customer)).size;

  // Line Chart Data (Revenue & Sales Trend by Date)
  const trendData = useMemo(() => {
    const grouped = {};
    filteredOrders.forEach((o) => {
      if (!grouped[o.date]) {
        grouped[o.date] = { date: o.date.slice(5), revenue: 0, sales: 0 };
      }
      if (o.status !== 'Cancelled') {
        grouped[o.date].revenue += o.amount;
        grouped[o.date].sales += o.items * 1000;
      }
    });
    return Object.values(grouped);
  }, [filteredOrders]);

  // Pie Chart Data (Order Status Breakdown)
  const statusData = useMemo(() => {
    const counts = { Completed: 0, Processing: 0, Pending: 0, Cancelled: 0 };
    filteredOrders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    return Object.keys(counts)
      .map((key) => ({ name: key, value: counts[key] }))
      .filter((item) => item.value > 0);
  }, [filteredOrders]);

  const handleReset = () => {
    setCategory('All');
    setStatus('All');
    setStartDate('2026-12-01');
    setEndDate('2026-12-12');
  };

  return (
    <Box sx={{ bgcolor: '#f1f5f9', minHeight: '100vh', pb: 5 }}>
      {/* Top Navbar */}
      <AppBar position="static" sx={{ bgcolor: '#0f172a', mb: 3 }}>
        <Toolbar>
          <Typography variant="h6" fontWeight="bold">
            Order Management Analytics Dashboard
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg">
        {/* Filters */}
        <Paper sx={{ p: 2.5, mb: 3, borderRadius: 2 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(5, 1fr)' },
              gap: 2,
              alignItems: 'center',
            }}
          >
            <TextField
              label="From Date"
              type="date"
              size="small"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label="To Date"
              type="date"
              size="small"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <FormControl size="small" fullWidth>
              <InputLabel>Category</InputLabel>
              <Select value={category} label="Category" onChange={(e) => setCategory(e.target.value)}>
                <MenuItem value="All">All Categories</MenuItem>
                <MenuItem value="Electronics">Electronics</MenuItem>
                <MenuItem value="Clothing">Clothing</MenuItem>
                <MenuItem value="Fitness">Fitness</MenuItem>
                <MenuItem value="Home">Home</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" fullWidth>
              <InputLabel>Status</InputLabel>
              <Select value={status} label="Status" onChange={(e) => setStatus(e.target.value)}>
                <MenuItem value="All">All Statuses</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Processing">Processing</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
            <Button variant="outlined" onClick={handleReset} sx={{ height: 40 }}>
              Reset Filters
            </Button>
          </Box>
        </Paper>

        {/* KPI Widgets */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: 2,
            mb: 3,
          }}
        >
          <Card sx={{ borderLeft: '5px solid #2563eb', borderRadius: 2 }}>
            <CardContent>
              <Typography color="text.secondary" variant="body2">Total Revenue</Typography>
              <Typography variant="h5" fontWeight="bold" mt={0.5}>
                ₹{totalRevenue.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>

          <Card sx={{ borderLeft: '5px solid #16a34a', borderRadius: 2 }}>
            <CardContent>
              <Typography color="text.secondary" variant="body2">Total Sales (Units)</Typography>
              <Typography variant="h5" fontWeight="bold" mt={0.5}>
                {totalSales}
              </Typography>
            </CardContent>
          </Card>

          <Card sx={{ borderLeft: '5px solid #f59e0b', borderRadius: 2 }}>
            <CardContent>
              <Typography color="text.secondary" variant="body2">Total Orders</Typography>
              <Typography variant="h5" fontWeight="bold" mt={0.5}>
                {totalOrders}
              </Typography>
            </CardContent>
          </Card>

          <Card sx={{ borderLeft: '5px solid #8b5cf6', borderRadius: 2 }}>
            <CardContent>
              <Typography color="text.secondary" variant="body2">Customers</Typography>
              <Typography variant="h5" fontWeight="bold" mt={0.5}>
                {totalCustomers}
              </Typography>
            </CardContent>
          </Card>
        </Box>

        {/* Charts */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.5fr 1fr' },
            gap: 2.5,
            mb: 3,
          }}
        >
          <Paper sx={{ p: 2.5, borderRadius: 2 }}>
            <Typography variant="h6" fontWeight="bold" mb={2}>
              Revenue & Sales Trend
            </Typography>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#2563eb" strokeWidth={2.5} />
                <Line type="monotone" dataKey="sales" name="Sales Index" stroke="#16a34a" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>

          <Paper sx={{ p: 2.5, borderRadius: 2 }}>
            <Typography variant="h6" fontWeight="bold" mb={2}>
              Order Status Breakdown
            </Typography>
            {statusData.length === 0 ? (
              <Typography color="text.secondary" textAlign="center" py={8}>
                No orders match the selected filters.
              </Typography>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    label
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Box>

        {/* Recent Orders Table */}
        <Paper sx={{ p: 2.5, borderRadius: 2 }}>
          <Typography variant="h6" fontWeight="bold" mb={2}>
            Recent Orders ({filteredOrders.length})
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow>
                  <TableCell><strong>Order ID</strong></TableCell>
                  <TableCell><strong>Customer</strong></TableCell>
                  <TableCell><strong>Category</strong></TableCell>
                  <TableCell><strong>Date</strong></TableCell>
                  <TableCell><strong>Amount</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      No matching orders found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders.map((order) => (
                    <TableRow key={order.id} hover>
                      <TableCell>{order.id}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell>{order.category}</TableCell>
                      <TableCell>{order.date}</TableCell>
                      <TableCell><strong>₹{order.amount.toLocaleString()}</strong></TableCell>
                      <TableCell>
                        <Chip
                          label={order.status}
                          color={STATUS_CHIP_COLOR[order.status]}
                          size="small"
                          sx={{ fontWeight: 'bold' }}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Container>
    </Box>
  );
}