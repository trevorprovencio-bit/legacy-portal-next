// The one place screens get the co-op's data from.
//
// TO USE A REAL API: build a `CoopData` object from it and export that as `coop` instead. types.ts says what each
// part must look like, and nothing outside this folder imports from sample/. Screens read `coop` while they render,
// so the API's answer has to be in before the first screen shows.
//
// What a visitor changes (payments, sign-ups, admin edits) is kept apart, in ../store.js.
import type { CoopData } from './types';
import { family } from './sample/carter-family';
import { charterPeriods, pastPackets } from './sample/charter';
import { classes } from './sample/classes';
import { dates, now, today, year } from './sample/dates';
import { documents } from './sample/documents';
import { events, nightOutPrice } from './sample/events';
import { families, familyCount, invoices } from './sample/families';
import { birthdayPackages, funds, giftAmounts, scholarshipHelp } from './sample/giving';
import { help } from './sample/help';
import { checkInPin, jobs, sheets, todayShifts } from './sample/helping';
import { applicants, sampleJoin } from './sample/join';
import { lunch } from './sample/lunch';
import { threads, welcome } from './sample/messages';
import { office } from './sample/office';
import { oneTrackGoal, openShifts, swapOffer, volunteerGoal } from './sample/shifts';
import { links, photos, resources, site } from './sample/site';
import { clips, howTos, socialPhotos } from './sample/social';
import { registration, springClasses } from './sample/spring-catalog';
import { storeItems } from './sample/store';
import { absenceReasons, attendance, classSize, payouts, teacherSignedIn } from './sample/teachers';

export const coop: CoopData = {
  today, now, year, dates,
  classes, springClasses, registration,
  family, families, familyCount, invoices,
  openShifts, swapOffer, volunteerGoal, oneTrackGoal,
  todayShifts, checkInPin, sheets, jobs,
  lunch, events, nightOutPrice,
  messages: { threads, welcome },
  documents, resources, links, site, photos,
  teacherSignedIn, classSize, payouts, absenceReasons, attendance,
  charterPeriods, pastPackets,
  office,
  storeItems, funds, giftAmounts, birthdayPackages, scholarshipHelp,
  clips, socialPhotos, howTos,
  sampleJoin, applicants, help,
};
