import http from 'k6/http';
import exec from 'k6/execution';

const profile = __ENV.PROFILE || 'mixed';
const rate = Number(__ENV.RATE || '100');
const runId = Number(__ENV.RUN_ID || '1');
const origin = __ENV.ORIGIN || 'http://127.0.0.1:4300';
const encoding = __ENV.ENCODING || 'gzip';
const sources = [
  'direct',
  'instagram',
  'facebook',
  'whatsapp',
  'poster',
  'other',
];

if (!['http://127.0.0.1:4300', 'http://127.0.0.1:4400'].includes(origin)) {
  throw new Error('This test targets the isolated loopback stack only.');
}
if (!['home', 'mixed', 'events', 'hot', 'signup', 'health'].includes(profile)) {
  throw new Error('Unknown load profile: ' + profile);
}
if (!Number.isInteger(runId) || runId < 1 || runId > 65535) {
  throw new Error('RUN_ID must be an integer from 1 to 65535.');
}
if (!['gzip', 'identity'].includes(encoding)) {
  throw new Error('ENCODING must be gzip or identity.');
}

const measuredRoutes = {
  home: ['/'],
  mixed: ['/', '/api/events', '/api/alerts'],
  events: ['/api/events'],
  hot: ['/api/events'],
  signup: ['/api/alerts'],
  health: ['/api/health'],
};

export const options = {
  scenarios: {
    load: {
      executor: 'constant-arrival-rate',
      rate,
      timeUnit: '1s',
      duration: __ENV.DURATION || '15s',
      preAllocatedVUs: Math.min(rate, 100),
      maxVUs: 300,
      gracefulStop: '6s',
    },
  },
  discardResponseBodies: true,
  maxRedirects: 0,
  summaryTrendStats: ['avg', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
  // Explicitly request tagged metrics in the summary for each tested route.
  thresholds: Object.fromEntries(
    measuredRoutes[profile].map((path) => [
      `http_req_duration{name:${path}}`,
      ['p(99)>=0'],
    ]),
  ),
};

function get(path, name) {
  return http.get(origin + path, {
    headers: { 'Accept-Encoding': encoding },
    timeout: '5s',
    tags: { name },
  });
}

function post(path, data, ip) {
  return http.post(origin + path, JSON.stringify(data), {
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip },
    timeout: '5s',
    tags: { name: path },
  });
}

export default function () {
  const iteration = exec.scenario.iterationInTest;
  const source =
    profile === 'hot' ? 'instagram' : sources[iteration % sources.length];
  const visitor = iteration + 1;
  const upper = Math.floor(visitor / 65536).toString(16);
  const lower = (visitor % 65536).toString(16);
  const ip = `2001:db8:${runId.toString(16)}::${upper}:${lower}`;
  if (profile === 'health') {
    get('/api/health', '/api/health');
    return;
  }

  if (profile === 'home' || profile === 'mixed') get('/', '/');
  if (profile === 'mixed' || profile === 'events' || profile === 'hot') {
    const event =
      profile === 'mixed' ||
      profile === 'hot' ||
      Math.floor(iteration / sources.length) % 2 === 0
        ? 'visits'
        : 'ticketClicks';
    post('/api/events', { source, event }, ip);
  }
  if (profile === 'signup' || (profile === 'mixed' && iteration % 20 === 0)) {
    // Ten percent of attempts use shared addresses to exercise duplicate suppression.
    const signupIndex = profile === 'mixed' ? iteration / 20 : iteration;
    const contact =
      signupIndex % 10 === 0
        ? `duplicate-${signupIndex % 20}@example.test`
        : `load-${runId}-${iteration}@example.test`;
    post(
      '/api/alerts',
      { channel: 'email', contact, source, consent: true },
      ip,
    );
  }
}
