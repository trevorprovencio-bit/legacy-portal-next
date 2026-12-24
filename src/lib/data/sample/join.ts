// Made-up details for the "Fill in a sample family" button on the join page.
import type { JoinForm } from '../types';

export const sampleJoin: JoinForm = {
  you: { first: 'Jordan', last: 'Winslow', email: 'jordan.w@example.com', phone: '(760) 555-0164' },
  other: { first: 'Sam', last: 'Winslow', email: 'sam.w@example.com', phone: '(760) 555-0165' },
  kids: [{ name: 'Wren', grade: '1st grade', notes: 'Peanut allergy' }, { name: 'Theo', grade: '4th grade', notes: '' }],
  address: '48 Sample Lane, Anytown, CA 90000', contact: { name: 'Aunt Robin', phone: '(760) 555-0166' },
};
