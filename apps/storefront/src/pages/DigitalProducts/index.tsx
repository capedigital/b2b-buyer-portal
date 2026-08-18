import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

import { DigitalProduct, launchVppo, useDigitalProducts } from './useDigitalProducts';

const formatDate = (value: string | null) => {
  if (!value) return '—';

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
};

function AccessRow({ product, customerToken }: { product: DigitalProduct; customerToken: string }) {
  let status = 'No access';
  if (product.access === 'STAFF') status = 'Staff access';
  else if (product.active) status = 'Active';
  const seats =
    product.access === 'STAFF'
      ? 'Not seat-limited'
      : `${product.seats.granted} granted · ${product.seats.used} in use · ${product.seats.available} available`;

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
      <Box
        sx={{
          borderTop: 4,
          borderColor: product.active ? '#4a6b3a' : 'grey.400',
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', lg: '1.25fr .65fr 1.2fr .8fr .8fr auto' },
          p: 2.5,
        }}
      >
        <Box>
          <Typography component="h2" sx={{ fontFamily: 'Georgia, serif', fontSize: 22 }}>
            {product.name}
          </Typography>
          <Typography color="text.secondary" variant="caption">
            Vocabulary Power Plus Online
          </Typography>
        </Box>
        <Box>
          <Typography color="text.secondary" display={{ lg: 'none' }} variant="caption">
            Status
          </Typography>
          <Chip
            color={product.active ? 'success' : 'default'}
            label={status}
            size="small"
            sx={{ fontWeight: 700 }}
          />
        </Box>
        <Box>
          <Typography color="text.secondary" variant="caption">
            Seats
          </Typography>
          <Typography fontSize={13}>{seats}</Typography>
        </Box>
        <Box>
          <Typography color="text.secondary" variant="caption">
            Access through
          </Typography>
          <Typography fontSize={13}>
            {product.access === 'STAFF' ? 'Ongoing' : formatDate(product.expiresAt)}
          </Typography>
        </Box>
        <Box>
          <Typography color="text.secondary" variant="caption">
            Price / source
          </Typography>
          <Typography fontSize={13} fontWeight={700}>
            {product.billing.price}
          </Typography>
          <Typography color="text.secondary" variant="caption">
            {product.billing.source}
            {product.billing.reference ? ` · Order #${product.billing.reference}` : ''}
          </Typography>
        </Box>
        <Stack alignItems={{ lg: 'flex-end' }} justifyContent="center" spacing={1}>
          <Button onClick={() => launchVppo(customerToken)} variant="contained">
            {product.active ? `Open ${product.name}` : 'View VPPO account'}
          </Button>
          {!product.active && (
            <Button
              component="a"
              href="mailto:info@prestwickhouse.com?subject=14-day%20VPPO%20Level%209%20teacher%20trial"
              size="small"
            >
              Request a teacher trial
            </Button>
          )}
        </Stack>
      </Box>
    </Paper>
  );
}

export default function DigitalProducts() {
  const { data, error, isPending, refetch } = useDigitalProducts();

  if (isPending) {
    return (
      <Stack alignItems="center" minHeight={320} justifyContent="center" spacing={2}>
        <CircularProgress size={32} />
        <Typography color="text.secondary">Loading your digital products…</Typography>
      </Stack>
    );
  }

  if (error || !data) {
    return (
      <Alert
        action={
          <Button color="inherit" onClick={() => refetch()} size="small">
            Try again
          </Button>
        }
        severity="error"
      >
        We could not load your digital products. Refresh this page or call Prestwick House at
        800-932-4593.
      </Alert>
    );
  }

  return (
    <Stack spacing={3}>
      <Paper
        variant="outlined"
        sx={{
          alignItems: { md: 'center' },
          bgcolor: '#f7f4ec',
          borderColor: '#d6cfbf',
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 3,
          justifyContent: 'space-between',
          p: { xs: 2.5, md: 4 },
        }}
      >
        <Box>
          <Typography
            color="#b84d2c"
            fontSize={11}
            fontWeight={800}
            letterSpacing=".09em"
            textTransform="uppercase"
          >
            Prestwick House digital products
          </Typography>
          <Typography component="h1" sx={{ fontFamily: 'Georgia, serif', fontSize: 34, mt: 0.75 }}>
            Your VPPO access
          </Typography>
          <Typography color="text.secondary" maxWidth={680} mt={1}>
            Review your levels and student-seat availability, then open the secure VPPO teacher
            workspace with this Prestwick House account.
          </Typography>
        </Box>
        <Box
          alt="Vocabulary Power Plus Online"
          component="img"
          src="https://www.vppo.app/brand/vppo-logo.svg"
          sx={{ height: 'auto', maxWidth: '100%', width: 330 }}
        />
      </Paper>

      <Paper sx={{ bgcolor: '#f7f4ec', p: 2.5 }} variant="outlined">
        <Typography sx={{ fontFamily: 'Georgia, serif', fontSize: 20 }}>
          Buy online. Start immediately.
        </Typography>
        <Typography color="text.secondary" mt={0.5}>
          Choose any number of seats for a class, school, or district. Once checkout is billed, paid
          access activates automatically—no quote request, setup call, or waiting.
        </Typography>
      </Paper>

      {data.portal === 'CUSTOMER_SERVICE' && (
        <Alert severity="info">
          Customer-service access is active. Open VPPO to verify educators and manage Level 9
          trials.
        </Alert>
      )}

      <Box>
        <Typography component="h2" sx={{ fontFamily: 'Georgia, serif', fontSize: 24 }}>
          Digital products & seats
        </Typography>
        <Typography color="text.secondary" mb={2}>
          Current access for {data.account.email}
        </Typography>
        <Stack spacing={1.5}>
          {data.products.map((product) => (
            <AccessRow customerToken={data.customerToken} key={product.level} product={product} />
          ))}
        </Stack>
      </Box>
    </Stack>
  );
}
