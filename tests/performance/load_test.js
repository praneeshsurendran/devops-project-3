import http from 'k6/http';
import { check, sleep } from 'k6';

const base = (__ENV.BASE_URL || 'http://localhost:8080').replace(/\/$/, '');
export const options = {
  stages: [{ duration: '30s', target: 10 }, { duration: '1m', target: 10 }, { duration: '15s', target: 0 }],
  thresholds: { http_req_failed: ['rate<0.02'], http_req_duration: ['p(95)<800'] },
};
export default function () {
  const response = http.get(`${base}/api/tasks`);
  check(response, { 'tasks list responds': (r) => r.status === 200 });
  sleep(1);
}
