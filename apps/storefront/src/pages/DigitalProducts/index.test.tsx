import {
  builder,
  faker,
  http,
  HttpResponse,
  renderWithProviders,
  screen,
  startMockServer,
  waitForElementToBeRemoved,
} from 'tests/test-utils';

import { DigitalProduct } from './useDigitalProducts';
import DigitalProducts from '.';

const { server } = startMockServer();

const buildProductWith = builder<DigitalProduct>(() => ({
  level: faker.number.int({ min: 1, max: 12 }),
  name: `Level ${faker.number.int({ min: 1, max: 12 })}`,
  active: faker.datatype.boolean(),
  access: faker.helpers.arrayElement(['STAFF', 'ENTITLED', 'LOCKED']),
  seats: {
    granted: faker.number.int({ min: 0, max: 50 }),
    used: faker.number.int({ min: 0, max: 50 }),
    available: faker.number.int({ min: 0, max: 50 }),
  },
  expiresAt: faker.date.future().toISOString(),
  billing: {
    source: faker.commerce.productName(),
    price: faker.commerce.price(),
    reference: faker.string.numeric(8),
  },
}));

describe('Digital products', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_VPPO_CLIENT_ID', 'test-client');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    document.querySelector('form[action="https://www.vppo.app/sso/bc"]')?.remove();
  });

  it('displays seat access and securely launches VPPO', async () => {
    const customerToken = faker.string.uuid();
    const email = faker.internet.email();
    const product = buildProductWith({
      level: 9,
      name: 'Level 9',
      active: true,
      access: 'ENTITLED',
      seats: { granted: 1, used: 0, available: 1 },
      billing: { source: '14-day trial', price: '$0.00', reference: null },
    });
    const submit = vi
      .spyOn(HTMLFormElement.prototype, 'submit')
      .mockImplementation(() => undefined);

    server.use(
      http.get('*/customer/current.jwt', ({ request }) => {
        expect(new URL(request.url).searchParams.get('app_client_id')).toBe('test-client');
        return new HttpResponse(customerToken);
      }),
      http.post('https://www.vppo.app/api/storefront/digital-products', async ({ request }) => {
        const body = await request.formData();
        expect(body.get('token')).toBe(customerToken);
        return HttpResponse.json({
          account: { email },
          portal: 'CUSTOMER',
          products: [product],
        });
      }),
    );

    const { user } = renderWithProviders(<DigitalProducts />);

    await waitForElementToBeRemoved(() => screen.queryByText(/loading your digital products/i));

    expect(screen.getByRole('heading', { name: 'Your VPPO access' })).toBeInTheDocument();
    expect(screen.getByText(/Current access for/i)).toHaveTextContent(email);
    expect(screen.getByText('1 granted · 0 in use · 1 available')).toBeInTheDocument();
    expect(screen.getByText('14-day trial')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open Level 9' }));

    const launchForm = document.querySelector<HTMLFormElement>(
      'form[action="https://www.vppo.app/sso/bc"]',
    );
    expect(launchForm?.method).toBe('post');
    expect(launchForm?.querySelector<HTMLInputElement>('input[name="token"]')?.value).toBe(
      customerToken,
    );
    expect(submit).toHaveBeenCalledOnce();
  });

  it('keeps an account without entitlement locked', async () => {
    const product = buildProductWith({
      level: 9,
      name: 'Level 9',
      active: false,
      access: 'LOCKED',
      seats: { granted: 0, used: 0, available: 0 },
      expiresAt: null,
      billing: { source: 'No order', price: '—', reference: null },
    });

    server.use(
      http.get('*/customer/current.jwt', () => new HttpResponse(faker.string.uuid())),
      http.post('https://www.vppo.app/api/storefront/digital-products', () =>
        HttpResponse.json({
          account: { email: faker.internet.email() },
          portal: 'CUSTOMER',
          products: [product],
        }),
      ),
    );

    renderWithProviders(<DigitalProducts />);

    await waitForElementToBeRemoved(() => screen.queryByText(/loading your digital products/i));

    expect(screen.getByText('No access')).toBeInTheDocument();
    expect(screen.getByText('0 granted · 0 in use · 0 available')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Request a teacher trial' })).toBeInTheDocument();
  });
});
