// src/pages/HistoryPage.tsx
import * as React from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Container,
  CssBaseline,
  Typography,
  Grid,
  Card,
  CardHeader,
  CardContent,
  CardActions,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../firebase/firebase';
import AppTheme from '../theme/AppTheme';
import ColorModeSelect from '../theme/ColorModeSelect';
import ProfileDropdown from '../components/ProfileDropdown';
import AnalysisDisplay from '../components/AnalysisDisplay';

export interface AnalysisData {
  product: string;
  analysisSummary: string;
  overallSentiment: 'positive' | 'neutral' | 'negative';
  pros: string[];
  cons: string[];
  recommendation: 'buy' | 'do not buy' | 'consider';
}

const HistoryPage: React.FC = () => {
  const [user, setUser] = React.useState<any>(null);
  const [searches, setSearches] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedAnalysis, setSelectedAnalysis] = React.useState<AnalysisData | null>(null);
  const [openDialog, setOpenDialog] = React.useState(false);

  // Monitor user authentication
  React.useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return unsubscribeAuth;
  }, []);

  // Fetch user's search history from Firestore
  React.useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'searches'),
      where('email', '==', user.email)
    );
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const searchData: any[] = [];
        querySnapshot.forEach((doc) => {
          searchData.push({ id: doc.id, ...doc.data() });
        });
        setSearches(searchData);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching search history: ', error);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [user]);

  const handleViewDetails = (analysis: AnalysisData) => {
    setSelectedAnalysis(analysis);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedAnalysis(null);
  };

  return (
    <AppTheme>
      <CssBaseline enableColorScheme />
      
      {/* Right-side toggles and profile */}
      <Box
        sx={{
          position: 'fixed',
          top: '1rem',
          right: '1rem',
          zIndex: 2000,
          display: 'flex',
          gap: 1,
        }}
      >
        <ColorModeSelect />
        <ProfileDropdown
          userName={user?.displayName || 'User'}
          userEmail={user?.email || 'unknown@example.com'}
        />
      </Box>

      <Container sx={{ mt: 6 }}>
        <Typography variant="h4" align="center" gutterBottom>
          Search History
        </Typography>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <CircularProgress />
          </Box>
        ) : searches.length === 0 ? (
          <Typography align="center" variant="body1" sx={{ mt: 2 }}>
            You haven't made any queries yet.
          </Typography>
        ) : (
          <Grid container spacing={3} sx={{ mt: 2 }}>
            {searches.map((search) => {
              const { id, query, analysis, timestamp } = search;
              const timeString = timestamp?.toDate
                ? timestamp.toDate().toLocaleString()
                : String(timestamp);

              return (
                <Grid item xs={12} sm={6} md={4} key={id}>
                  <Card
                    component={Paper}
                    variant="outlined"
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      borderRadius: 2,
                      boxShadow: (theme) =>
                        theme.palette.mode === 'dark'
                          ? '0 2px 5px rgba(0,0,0,0.4)'
                          : '0 2px 5px rgba(0,0,0,0.1)',
                    }}
                  >
                    <CardHeader
                      titleTypographyProps={{ variant: 'h6' }}
                      title={query}
                      subheader={`Searched on: ${timeString}`}
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        {analysis?.analysisSummary
                          ? analysis.analysisSummary
                          : 'No quick summary found.'}
                      </Typography>
                    </CardContent>
                    <CardActions sx={{ justifyContent: 'flex-end', p: 2 }}>
                      <Button
                        variant="contained"
                        onClick={() => handleViewDetails(analysis)}
                        disabled={!analysis}
                      >
                        Inspect
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Container>

      {/* Dialog for showing detailed analysis */}
      <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="md">
        <DialogTitle>
          Detailed Product Insights
          <IconButton
            aria-label="close"
            onClick={handleCloseDialog}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {selectedAnalysis ? (
            <Box sx={{ p: 2 }}>
              <AnalysisDisplay analysis={selectedAnalysis} />
            </Box>
          ) : (
            <Typography>No analysis data is available for this item.</Typography>
          )}
        </DialogContent>
      </Dialog>
    </AppTheme>
  );
};

export default HistoryPage;
