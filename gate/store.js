// Kho tài khoản: Upstash Redis qua REST (chỉ dùng fetch, không cần thư viện). Vercel tự đặt biến môi trường khi thêm
// Upstash Redis ở mục Storage của project. Chạy thử trên máy (npm run preview) thì dùng kho trong bộ nhớ.
//   lumj:user:<tên>  → { salt, hash, iter, created }
//   lumj:fail:<tên>  → số lần đăng nhập sai liên tiếp, tự xoá sau FAIL_WINDOW giây

export const FAIL_LIMIT = 10;
export const FAIL_WINDOW = 15 * 60;
const userKey = name => `lumj:user:${name}`;
const failKey = name => `lumj:fail:${name}`;

export function redisStore(url, token, fetcher = fetch) {
  const call = async (path, body) => {
    const res = await fetcher(`${url.replace(/\/$/, '')}${path}`, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error(`Redis ${res.status}`);
    return res.json();
  };
  const run = async (...args) => (await call('', args)).result;
  return {
    async getUser(name) {
      const raw = await run('GET', userKey(name));
      return raw ? JSON.parse(raw) : null;
    },
    // false nếu tên đã có người dùng (SET ... NX: hai người đăng ký cùng lúc thì chỉ một người được)
    createUser: async (name, record) => (await run('SET', userKey(name), JSON.stringify(record), 'NX')) === 'OK',
    fails: async name => Number((await run('GET', failKey(name))) ?? 0),
    async addFail(name) {
      const [, count] = await call('/pipeline', [['SET', failKey(name), '0', 'EX', String(FAIL_WINDOW), 'NX'], ['INCR', failKey(name)]]);
      return Number(count.result);
    },
    clearFails: async name => void (await run('DEL', failKey(name))),
  };
}

export function memoryStore() {
  const users = new Map();
  const fails = new Map();
  return {
    getUser: async name => users.get(name) ?? null,
    async createUser(name, record) {
      if (users.has(name)) return false;
      users.set(name, record);
      return true;
    },
    fails: async name => fails.get(name) ?? 0,
    addFail: async name => fails.set(name, (fails.get(name) ?? 0) + 1).get(name),
    clearFails: async name => void fails.delete(name),
  };
}

// Biến của Upstash trên Vercel: KV_REST_API_* (kiểu Vercel KV cũ) hoặc UPSTASH_REDIS_REST_*
export function storeFromEnv(env) {
  const url = env.KV_REST_API_URL ?? env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN ?? env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? redisStore(url, token) : null;
}
