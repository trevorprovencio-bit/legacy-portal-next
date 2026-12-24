// Every class page: when it meets, who teaches it and what the teacher posted.
import { coop } from './data';

export const CLASS_DATA = coop.classes;

/** "Claire Dawson (Ms. Claire)" is "Ms. Claire" everywhere outside her class page. */
export const shortTeacher = (t) => (/\(([^)]+)\)/.exec(t) || [])[1] || t;
