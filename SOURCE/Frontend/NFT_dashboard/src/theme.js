import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#321fdb',
      light: '#4e3fe4',
      dark: '#1a1c2e',
    },
    secondary: {
      main: '#39f',
      light: '#6c757d',
      dark: '#343a40',
    },
    info: {
      main: '#0dcaf0',
      light: '#0dcaf0',
      dark: '#0dcaf0',
    },
    success: {
      main: '#2eb85c',
      light: '#2eb85c',
      dark: '#2eb85c',
    },
    warning: {
      main: '#f9b115',
      light: '#f9b115',
      dark: '#f9b115',
    },
    danger: {
      main: '#e55353',
      light: '#e55353',
      dark: '#e55353',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
  },
}); 