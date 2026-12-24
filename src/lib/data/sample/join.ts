// New families: made-up details for the "Fill in a sample family" button on the join page, and one family
// already waiting for the office in Admin.
import type { Applicant, JoinForm } from '../types';

export const sampleJoin: JoinForm = {
  you: { first: 'Jordan', last: 'Winslow', email: 'jordan.w@example.com', phone: '(760) 555-0164' },
  other: { first: 'Sam', last: 'Winslow', email: 'sam.w@example.com', phone: '(760) 555-0165' },
  kids: [{ name: 'Wren', grade: '1st grade', notes: 'Peanut allergy' }, { name: 'Theo', grade: '4th grade', notes: '' }],
  address: '48 Sample Lane, Anytown, CA 90000', contact: { name: 'Aunt Robin', phone: '(760) 555-0166' },
};

export const applicants: Applicant[] = [
  { id: 'new-marsh', joined: '2026-12-14', form: {
    you: { first: 'Elise', last: 'Marsh', email: 'elise.m@example.com', phone: '(760) 555-0171' }, other: null,
    kids: [{ name: 'Clara', grade: '2nd grade', notes: 'Uses an inhaler' }, { name: 'Hugo', grade: 'Kindergarten', notes: '' }],
    address: '310 Sample Lane, Anytown, CA 90000', contact: { name: 'Grandma June', phone: '(760) 555-0172' },
  } },
];
