type LoginUser = {
  login: string;
  type: string;
};

export function partitionUsers<T extends LoginUser>(
  list: T[],
  options: { filterAuthor: string; excludeBots: boolean },
): { users: T[]; bots: T[] } {
  let filtered = list;
  if (options.filterAuthor) {
    const authorFilter = new RegExp(options.filterAuthor);
    filtered = list.filter((item) => !authorFilter.test(item.login));
  }
  const isBot = (el: T) => el.type === 'Bot' || el.login.includes('actions-user');
  return {
    bots: filtered.filter(isBot),
    users: options.excludeBots ? filtered.filter((el) => !isBot(el)) : filtered,
  };
}
