import assert from 'node:assert/strict';
import test from 'node:test';
import { setUserKeyId } from '../src/services/storage-user-repo';

test('stores the first client-reported user key id using a write-once update', async () => {
  let preparedSql = '';
  let bound: unknown[] = [];
  const db = {
    prepare(sql: string) {
      preparedSql = sql;
      return {
        bind(...values: unknown[]) {
          bound = values;
          return {
            async run() { return { meta: { changes: 1 } }; },
          };
        },
      };
    },
  } as any;
  assert.equal(await setUserKeyId(db, 'user-1', '0123456789abcdef0123456789abcdef'), true);
  assert.match(preparedSql, /WHERE id = \? AND user_key_id IS NULL$/);
  assert.deepEqual(bound, ['0123456789abcdef0123456789abcdef', 'user-1']);
});

test('reports a lost concurrent write so the handler can read back the winner', async () => {
  const db = {
    prepare(sql: string) {
      return {
        bind() {
          return { async run() { return { meta: { changes: 0 } }; } };
        },
      };
    },
  } as any;
  assert.equal(await setUserKeyId(db, 'user-1', '0123456789abcdef0123456789abcdef'), false);
});
