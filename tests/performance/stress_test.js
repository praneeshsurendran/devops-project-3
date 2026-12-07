import http from 'k6/http';
import { check, sleep } from 'k6';

const base = (__ENV.BASE_URL || 'http://localhost:8080').replace(/\/$/, '');
export const options = {
  stages: [{ duration: '20s', target: 20 }, { duration: '30s', target: 50 }, { duration: '20s', target: 100 }, { duration: '10s', target: 0 }],
  thresholds: { http_req_failed: ['rate<0.10'], http_req_duration: ['p(95)<2000'] },
};
export default function () {
  const response = http.get(`${base}/api/tasks`);
  check(response, { 'API responds': (r) => r.status === 200 });
  sleep(0.2);
}
