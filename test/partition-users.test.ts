import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { partitionUsers } from '../src/partition-users.ts';

const list = [
  { login: 'alice', type: 'User' },
  { login: 'bob', type: 'User' },
  { login: 'renovate[bot]', type: 'Bot' },
  { login: 'github-actions[bot]', type: 'Bot' },
  { login: 'actions-user', type: 'User' },
];

const logins = (users: { login: string }[]) => users.map((user) => user.login);

describe('partitionUsers', () => {
  it('keeps filter-author when excludeBots is also on', () => {
    const { users, bots } = partitionUsers(list, {
      filterAuthor: '(bob|renovate\\[bot\\])',
      excludeBots: true,
    });
    assert.deepEqual(logins(users), ['alice']);
    assert.deepEqual(logins(bots), ['github-actions[bot]', 'actions-user']);
  });

  it('still removes a matched author when excludeBots is off', () => {
    const { users, bots } = partitionUsers(list, {
      filterAuthor: 'bob',
      excludeBots: false,
    });
    assert.deepEqual(logins(users), [
      'alice',
      'renovate[bot]',
      'github-actions[bot]',
      'actions-user',
    ]);
    assert.deepEqual(logins(bots), ['renovate[bot]', 'github-actions[bot]', 'actions-user']);
  });

  it('excludes bots and actions-user when filter-author is empty', () => {
    const { users, bots } = partitionUsers(list, {
      filterAuthor: '',
      excludeBots: true,
    });
    assert.deepEqual(logins(users), ['alice', 'bob']);
    assert.deepEqual(logins(bots), ['renovate[bot]', 'github-actions[bot]', 'actions-user']);
  });

  it('keeps every contributor when both filters are off', () => {
    const { users, bots } = partitionUsers(list, {
      filterAuthor: '',
      excludeBots: false,
    });
    assert.deepEqual(logins(users), logins(list));
    assert.deepEqual(logins(bots), ['renovate[bot]', 'github-actions[bot]', 'actions-user']);
  });

  it('drops matched bot accounts from the bot list', () => {
    const { users, bots } = partitionUsers(list, {
      filterAuthor: '(renovate\\[bot\\]|renovate-bot|dependabot\\[bot\\])',
      excludeBots: true,
    });
    assert.deepEqual(logins(users), ['alice', 'bob']);
    assert.deepEqual(logins(bots), ['github-actions[bot]', 'actions-user']);
  });

  it('does not change the input list', () => {
    const input = list.map((user) => ({ ...user }));
    partitionUsers(input, { filterAuthor: 'alice', excludeBots: true });
    assert.deepEqual(input, list);
  });

  it('returns empty lists for an empty input', () => {
    const { users, bots } = partitionUsers([], {
      filterAuthor: 'alice',
      excludeBots: true,
    });
    assert.deepEqual(users, []);
    assert.deepEqual(bots, []);
  });
});
