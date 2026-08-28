import { describe, expect, it } from 'vitest';
import {
  claimsAuthorized,
  descendants,
  parseRevision,
  subtreeDepth,
  validateIcon,
  validateName,
  validateParentId,
} from '../public/_worker.js';

const folders = [
  { id: 'f-00000001', name: 'Root', parentId: undefined },
  { id: 'f-00000002', name: 'Child', parentId: 'f-00000001' },
  { id: 'f-00000003', name: 'Grandchild', parentId: 'f-00000002' },
];

describe('folder validation', () => {
  it('validates revisions and parent ids', () => {
    expect(parseRevision('3')).toBe(3);
    expect(parseRevision('0')).toBeNull();
    expect(parseRevision('nope')).toBeNull();
    expect(validateParentId('f-1234abcd')).toBe('f-1234abcd');
    expect(validateParentId(null)).toBeNull();
  });

  it('validates names and icons', () => {
    expect(validateName('  Campaigns  ')).toBe('Campaigns');
    expect(validateIcon({ type: 'color', value: '#F6C900' })).toEqual({
      type: 'color',
      value: '#F6C900',
    });
    expect(() => validateIcon({ type: 'color', value: 'yellow' })).toThrow();
  });

  it('calculates descendants and subtree depth', () => {
    expect([...descendants(folders, 'f-00000001')]).toEqual(['f-00000002', 'f-00000003']);
    expect(subtreeDepth(folders, 'f-00000001')).toBe(3);
  });
});

describe('Access claims', () => {
  const issuer = 'https://lt-paid-media.cloudflareaccess.com';
  const now = Date.now();

  it.each(['owner@digitalbee.ai', 'staff@locus-t.com.my'])('allows approved domain %s', (email) => {
    expect(
      claimsAuthorized(
        { iss: issuer, aud: ['portal-aud'], exp: Math.ceil(now / 1000) + 60, email },
        issuer,
        ['portal-aud'],
        now,
      ),
    ).toBe(true);
  });

  it('rejects wrong domains, audiences, issuers and expired tokens', () => {
    const valid = { iss: issuer, aud: ['portal-aud'], exp: Math.ceil(now / 1000) + 60 };
    expect(
      claimsAuthorized({ ...valid, email: 'owner@gmail.com' }, issuer, ['portal-aud'], now),
    ).toBe(false);
    expect(
      claimsAuthorized({ ...valid, email: 'owner@digitalbee.ai' }, issuer, ['other'], now),
    ).toBe(false);
    expect(
      claimsAuthorized(
        { ...valid, iss: 'https://wrong.example', email: 'owner@digitalbee.ai' },
        issuer,
        ['portal-aud'],
        now,
      ),
    ).toBe(false);
    expect(
      claimsAuthorized(
        { ...valid, exp: 1, email: 'owner@digitalbee.ai' },
        issuer,
        ['portal-aud'],
        now,
      ),
    ).toBe(false);
  });
});
