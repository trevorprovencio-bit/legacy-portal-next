// Which conversations have something new in them.
import { coop } from './data';
import type { Thread } from './data/types';
import type { Shared } from './shared';

/** New until it's opened or answered. A conversation this family wrote in last has nothing new. */
export const isUnread = (d: Shared, t: Thread) => t.msgs.at(-1)?.[0] === 'them' && !d.readThreads?.[t.name] && !d.sentMessages?.[t.name]?.length;
export const unreadCount = (d: Shared) => (d.isNew ? [coop.messages.welcome] : coop.messages.threads).filter((t) => isUnread(d, t)).length;
