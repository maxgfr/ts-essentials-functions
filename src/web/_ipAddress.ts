const byte = '(25[0-5]|2[0-4]\\d|[01]?\\d?\\d)';

/** Source of a regular expression for an IPv4 address. */
export const ipv4 = `(${byte}\\.){3}${byte}`;

const ipv4AtTheEnd = new RegExp(`(^|:)${ipv4}$`);

/**
 * Tells whether a text is an IPv6 address, without its brackets.
 */
export const isIpv6 = (text: string): boolean => {
  // An IPv4 address may stand for the last two groups, as in ::ffff:10.0.0.1
  const halves = text
    .replace(ipv4AtTheEnd, (_, before) => `${before}0:0`)
    .split('::');
  const groups = halves.flatMap((half) => (half ? half.split(':') : []));

  return (
    groups.every((group) => /^[\da-f]{1,4}$/i.test(group)) &&
    // `::` stands for one group of zeros or more, and appears once at most
    (halves.length === 1
      ? groups.length === 8
      : halves.length === 2 && groups.length < 8)
  );
};
