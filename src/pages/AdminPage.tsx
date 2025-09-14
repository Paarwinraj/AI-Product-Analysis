// src/pages/AdminPage.tsx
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
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import AppTheme from '../theme/AppTheme';
import ColorModeSelect from '../theme/ColorModeSelect';
import { db } from '../firebase/firebase';
import AdminHeaderContent from '../components/AdminHeader';
import AnalysisDisplay from '../components/AnalysisDisplay';

interface AnalysisData {
  product: string;
  analysisSummary: string;
  overallSentiment: 'positive' | 'neutral' | 'negative';
  pros: string[];
  cons: string[];
  recommendation: 'buy' | 'do not buy' | 'consider';
}

const AdminPage: React.FC = () => {
  const [searches, setSearches] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedAnalysis, setSelectedAnalysis] = React.useState<AnalysisData | null>(null);
  const [openDialog, setOpenDialog] = React.useState(false);

  React.useEffect(() => {
    const q = query(collection(db, 'searches'), orderBy('timestamp', 'desc'));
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
        console.error('Error fetching searches: ', error);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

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
      <ColorModeSelect sx={{ position: 'fixed', top: '1rem', right: '1rem', zIndex: 2000 }} />
      <AdminHeaderContent />
      <Container sx={{ mt: 4, mb: 4 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={3} sx={{ mt: 2 }}>
            {searches.map((search) => {
              const timeString = search.timestamp?.toDate
                ? search.timestamp.toDate().toLocaleString()
                : String(search.timestamp);
              return (
                <Grid item xs={12} sm={6} md={4} key={search.id}>
                  <Card
                    component={Paper}
                    variant="outlined"
                    sx={{
                      borderRadius: 2,
                      boxShadow: (theme) =>
                        theme.palette.mode === 'dark'
                          ? '0 2px 5px rgba(0,0,0,0.4)'
                          : '0 2px 5px rgba(0,0,0,0.1)',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <CardHeader
                      title={search.query}
                      subheader={
                        <>
                          <Typography variant="caption" color="text.secondary">
                            {search.email || "unknown"}
                          </Typography>
                          <br />
                          <Typography variant="caption" color="text.secondary">
                            {`Searched on: ${timeString}`}
                          </Typography>
                        </>
                      }
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        {search.analysis && search.analysis.analysisSummary
                          ? search.analysis.analysisSummary
                          : "No summary available."}
                      </Typography>
                    </CardContent>
                    <CardActions sx={{ justifyContent: 'flex-end', p: 2 }}>
                      <Button variant="contained" onClick={() => handleViewDetails(search.analysis)}>
                        View Details
                      </Button>
                      
                    </CardActions>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Container>
      <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="md">
        <DialogTitle>
          Analysis Details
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
            <Typography>No analysis available.</Typography>
          )}
        </DialogContent>
      </Dialog>
    </AppTheme>
  );
};

export default AdminPage;
