import { useQuery } from '@tanstack/react-query';

interface BillingSummary {
  source: string;
  price: string;
  reference: string | null;
}

export interface DigitalProduct {
  level: number;
  name: string;
  active: boolean;
  access: 'STAFF' | 'ENTITLED' | 'LOCKED';
  seats: {
    granted: number;
    used: number;
    available: number;
  };
  expiresAt: string | null;
  billing: BillingSummary;
}

interface DigitalProductsSummary {
  account: { email: string };
  portal: 'CUSTOMER_SERVICE' | 'STAFF' | 'CUSTOMER';
  products: DigitalProduct[];
}

export interface DigitalProductsData extends DigitalProductsSummary {
  customerToken: string;
}

const statusUrl =
  import.meta.env.VITE_VPPO_STATUS_URL || 'https://www.vppo.app/api/storefront/digital-products';

function currentCustomerPath() {
  const clientId = import.meta.env.VITE_VPPO_CLIENT_ID;
  if (!clientId) {
    throw new Error('VPPO customer authentication is not configured.');
  }

  return `/customer/current.jwt?app_client_id=${encodeURIComponent(clientId)}`;
}

async function loadDigitalProducts(): Promise<DigitalProductsData> {
  const customerResponse = await fetch(currentCustomerPath(), {
    credentials: 'same-origin',
    cache: 'no-store',
  });
  const customerToken = customerResponse.ok ? (await customerResponse.text()).trim() : '';

  if (!customerToken) {
    throw new Error('Your Prestwick House session could not be verified.');
  }

  const response = await fetch(statusUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: new URLSearchParams({ token: customerToken }).toString(),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Your digital products could not be loaded.');
  }

  const summary = (await response.json()) as DigitalProductsSummary;
  return { ...summary, customerToken };
}

export function launchVppo(customerToken: string) {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = 'https://www.vppo.app/sso/bc';

  const input = document.createElement('input');
  input.type = 'hidden';
  input.name = 'token';
  input.value = customerToken;
  form.appendChild(input);
  document.body.appendChild(form);
  form.submit();
}

export function useDigitalProducts() {
  return useQuery({
    queryKey: ['vppo-digital-products'],
    queryFn: loadDigitalProducts,
    retry: 1,
  });
}
