import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#0f3d5c' },
    secondary: { main: '#2e9e6b' },
    warning: { main: '#f4b740' },
    background: { default: '#f4f6f8', paper: '#ffffff' },
    text: { primary: '#16232e', secondary: '#5b6b78' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
    h1: { fontSize: '2.1rem', fontWeight: 700 },
    h2: { fontSize: '1.7rem', fontWeight: 700 },
    h3: { fontSize: '1.35rem', fontWeight: 600 },
    h4: { fontSize: '1.15rem', fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 10 } },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: '1px solid #e4e9ee',
          boxShadow: '0 1px 2px rgba(15, 61, 92, 0.04)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: { rounded: { borderRadius: 14 } },
    },
  },
});

export default theme;
