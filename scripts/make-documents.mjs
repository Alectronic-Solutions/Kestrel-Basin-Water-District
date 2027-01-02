// Writes the District's forms, agendas, minutes and reports into public/documents as tagged PDFs
// (PDF/UA-1) that a screen reader can read and that can be filled in on screen.
// Run with `npm run documents` after changing a form, a meeting or the text below. Needs Node 22.18 or later.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { makePdf } from './pdf/pdf.ts';
import { forms } from '../content/forms.ts';

const root = join(import.meta.dirname, '..');
const sizes = {};
const longDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' });

function save(path, title, subtitle, blocks) {
  const file = join(root, 'public/documents', path);
  mkdirSync(dirname(file), { recursive: true });
  const data = makePdf({
    language: 'en', title, subtitle, organization: 'Kestrel Basin Water District',
    contact: ['4100 Basin Way, Arroyo Vale, California', 'Customer Services (559) 555-0140, relay service 711'],
    footer: 'Sample document for a fictional water district. Not an official record.',
    pageLabel: (page, total) => `Page ${page} of ${total}`,
    colors: { heading: '#123B5D', rule: '#C98B16' },
    blocks: [...blocks, { kind: 'heading', text: 'Need another format?' }, { kind: 'text', text: 'Call Customer Services at (559) 555-0140 or write to accessibility@kestrelbasin.example. Tell us the title of this document and the format that works for you, such as large print or a reading over the phone.' }],
  });
  writeFileSync(file, data);
  sizes[path] = `${Math.max(1, Math.round(data.length / 1024))} KB`;
}

const t = (label) => ({ label });
const area = (label) => ({ label, type: 'area' });
const pick = (label, ...options) => ({ label, type: 'choice', options });
const many = (label, ...options) => ({ label, type: 'choice', options, multiple: true });

const person = [[t('Full name'), t('Phone')], [t('Email')]];
const account = [[t('Full name'), t('Account number')], [t('Service address')], [t('Phone'), t('Email')]];
const engineer = [[t('Applicant or company'), t('Contact person')], [t('Phone'), t('Email')], [t('Project name'), t('Project address or parcel number')]];
const sign = (text) => [{ kind: 'heading', text: 'Signature', keep: 130 }, { kind: 'text', text }, { kind: 'fields', rows: [[t('Signature or typed name'), t('Date')]] }];

/** What each form asks for: [heading, rows] pairs, then the line above the signature. */
const asks = {
  'F-101': [[['About you', [...person, [pick('Type of account', 'Residential', 'Business', 'Landlord')]]], ['Where you need water', [[t('Service address')], [t('Mailing address, if different')], [t('Date service should start'), t('Date of move in')], [pick('You are the', 'Owner', 'Tenant', 'Property manager')]]], ['What to attach', [[many('Check what you are sending', 'Photo identification', 'Lease or closing statement')]]]], 'I am responsible for the water used at this address from the start date.'],
  'F-102': [[['Your account', account], ['Closing the account', [[t('Last day of service'), t('New phone, if it is changing')], [t('Address for the final bill')], [pick('Can we reach the meter without an appointment?', 'Yes', 'No')]]]], 'Please read the meter on the last day above and close this account.'],
  'F-103': [[['Your account', account], ['Person you are authorizing', [[t('Name'), t('Phone')], [t('Relationship to you')], [many('This person may', 'Ask about the bill', 'Make payments', 'Change the service')], [t('End date, if you want one')]]]], 'I give this person permission to discuss my account with the District. I can take it back at any time.'],
  'F-104': [[['Your account', account], ['How to pay', [[pick('Take the payment from', 'Checking', 'Savings')], [pick('Take it on', 'The due date', 'The 5th', 'The 20th')]]]], 'I agree to recurring payments for this account. Customer Services will call me for the bank details. I have not written them here.'],
  'F-105': [[['Your account', account], ['New mailing address', [[t('Street or PO box')], [t('City'), t('State'), t('ZIP code')], [t('Start using it on')], [pick('Is the service address changing too?', 'Yes', 'No')]]]], 'I am the account holder or an authorized user.'],
  'F-204': [[['Your account', account], ['What would work for you', [[t('Amount you owe'), t('Amount you can pay now')], [pick('Spread the rest over', '3 months', '6 months', '12 months')], [area('Anything we should know')]]]], 'I will pay each new bill on time while this arrangement is in place.'],
  'F-205': [[['Your account', account], ['The leak', [[t('Date you found it'), t('Date it was fixed')], [pick('Who fixed it', 'You', 'A plumber', 'Someone else')], [area('Where it was and how it was fixed')]]], ['What to attach', [[many('Check what you are sending', 'Repair receipt', 'Photos', 'Parts receipt')]]]], 'The leak was hidden, and it has been fixed.'],
  'F-206': [[['Your account', account], ['Your household', [[t('People in the home'), t('Total monthly income')], [many('Someone in the home gets', 'CalFresh', 'Medi-Cal', 'SSI', 'None')]]], ['What to attach', [[many('Check what you are sending', 'Award letter', 'Recent pay stub', 'Tax return')]]]], 'This is true as far as I know. I will tell the District if my income changes.'],
  'F-207': [[['Your account', account], ['The payment', [[t('Payment date'), t('Amount')], [pick('You paid by', 'Check', 'Bank account', 'Card')], [area('What happened')]]]], 'Please review this returned payment and any charge that came with it.'],
  'F-306': [[['Your account', account], ['What you bought or finished', [[pick('Type', 'Toilet', 'Clothes washer', 'Sprinkler timer', 'Landscape')], [t('Brand and model'), t('Amount you paid')], [t('Date bought'), t('Date installed')]]], ['What to attach', [[many('Check what you are sending', 'Receipt', 'Photo after installing')]]]], 'The item is installed at the service address above.'],
  'F-307': [[['Your account', account], ['Your project', [[t('Square feet of lawn to replace'), t('Planned start date')], [area('What will go in its place')], [pick('Will you change the sprinklers?', 'Yes', 'No')]]], ['What to attach', [[many('Check what you are sending', 'Photos of the lawn now', 'A simple sketch')]]]], 'I will not remove any lawn until the District approves this request.'],
  'F-308': [[['Your account', account], ['What you need', [[pick('Reason', 'New plants', 'Medical need', 'Repairs', 'Business need')], [t('Start date'), t('End date')], [area('Days, times and how the water will be used')]]]], 'I will go back to the regular watering days when this ends.'],
  'F-309': [[['Your account', account], ['The pool', [[t('Size in gallons'), t('Date you will fill it')], [pick('Reason', 'New pool', 'Repair', 'Refill')], [pick('Will you use a cover?', 'Yes', 'No')]]]], 'I will fill the pool on the date above or call the District to change it.'],
  'F-401': [[['About the project', engineer], ['What you are building', [[pick('Type', 'Homes', 'Business', 'Industrial', 'Public')], [t('Number of units'), t('Meter size needed')], [t('Peak flow needed, in gallons per minute')], [area('Describe the work')]]]], 'I understand that review begins when the plans and the review deposit arrive.'],
  'F-402': [[['About the project', engineer], ['What is in the package', [[many('Plans', 'Site plan', 'Utility plan', 'Grading plan')], [many('Water details', 'Meter and pipe sizes', 'Backflow device', 'Hydrants')], [many('Reports', 'Flow calculations', 'Fire marshal letter')], [area('Anything missing, and when it will arrive')]]]], 'The package matches the boxes checked above.'],
  'F-403': [[['About the project', engineer], ['Work near the water main', [[t('Nearest cross street'), t('Depth of digging')], [t('Start date'), t('End date')], [area('Describe the work and the equipment')], [pick('Have the utility lines been marked?', 'Yes', 'Not yet')]]]], 'I will not dig until the District approves this permit and the utility lines are marked.'],
  'F-404': [[['Who is renting', [[t('Company'), t('Contact person')], [t('Phone'), t('Email')]]], ['How the meter will be used', [[t('Hydrant location')], [t('Start date'), t('End date')], [pick('Use', 'Dust control', 'Construction', 'Event')], [t('Estimated gallons')]]]], 'I will return the meter in working order, report the reading each month and pay for the water used.'],
  'F-405': [[['About you', [[t('Company or agency'), t('Contact person')], [t('Phone'), t('Email')]]], ['Where you need the numbers', [[t('Address or nearest hydrant')], [t('Flow needed, in gallons per minute'), t('Date needed by')], [pick('What it is for', 'Sprinkler design', 'New building', 'Insurance')]]]], 'I understand that the numbers show one moment in time and can change.'],
  'F-409': [[['Where the device is', [[t('Service address')], [t('Account number'), t('Where it is on the property')], [t('Make and model'), t('Serial number')]]], ['Test results', [[t('Test date'), t('Tester name')], [t('Tester certification number'), t('Gauge calibration date')], [pick('Result', 'Passed', 'Failed', 'Passed after repair')], [area('Readings and repairs')]]]], 'I tested this device, and the readings are correct.'],
  'F-410': [[['Your property', account], ['What is connected to your water', [[many('Outside', 'Sprinklers', 'Pool or spa', 'Well', 'Rain tank')], [many('Inside', 'Fire sprinklers', 'Boiler', 'Water softener')], [pick('Is there a backflow device now?', 'Yes', 'No', 'Not sure')], [area('Anything else that uses water or chemicals')]]]], 'This describes the property today.'],
  'F-411': [[['About you', account], ['What you noticed', [[many('The water', 'Looks cloudy', 'Has a color', 'Smells', 'Tastes odd')], [pick('Where', 'Every tap', 'One tap', 'Hot water only')], [t('When it started')], [area('Describe it in your own words')]]]], 'If you think the water is unsafe, do not wait for this form. Call (559) 555-0140 now.'],
  'F-501': [[['About you, if you want to say', person], ['What you are looking for', [[area('Describe the records')], [t('From date'), t('To date')], [pick('Send them by', 'Email', 'Mail', 'I will look at them in person')]]]], 'You do not have to give your name or a reason to ask for public records.'],
  'F-502': [[['About you', person], ['Your topic', [[t('Title')], [t('Meeting date you have in mind')], [area('What you would like the Board to discuss')], [pick('Will you speak at the meeting?', 'Yes', 'No')]]]], 'The District Clerk will tell me whether the topic is scheduled and when.'],
  'F-503': [[['About you', [...person, [t('Mailing address')]]], ['What happened', [[t('Date and time'), t('Place')], [area('Describe what happened')], [area('Describe the damage or injury')], [t('Amount you are asking for')], [t('Names of any witnesses')]]]], 'This is true as far as I know. State law sets deadlines for claims, so send this form soon.'],
  'F-601': [[['About you', [...person, [t('Mailing address')], [t('Job you are applying for'), t('Date you can start')]]], ['Your experience', [[area('Most recent job: employer, title, dates and duties')], [area('Job before that')], [area('Training, licenses and certificates')]]], ['Help with applying', [[area('Tell us if you need an accommodation for the interview or a test')]]]], 'This is true as far as I know.'],
  'F-602': [[['About you', person], ['How you would like to help', [[many('I am interested in', 'Creek cleanups', 'School visits', 'Garden days')], [many('I am free', 'Weekdays', 'Evenings', 'Weekends')], [area('Languages, skills or anything you would need from us')]]]], 'The District will call when something fits.'],
};
const sendTo = { 'Customer account': 'Customer Services', 'Billing and payment': 'Customer Services', Conservation: 'the Conservation office', 'Development and permits': 'Engineering', 'Water quality': 'Water Quality', 'District government': 'the District Clerk', Employment: 'Human Resources' };

for (const form of forms) {
  const [parts, promise] = asks[form.id];
  save(`forms/${form.id}.pdf`, form.title.en, `Form ${form.id}, ${form.category.en.toLowerCase()}. Revised ${longDate(form.revised)}.`, [
    { kind: 'text', text: form.description.en },
    { kind: 'text', text: `You can type in the boxes or print the form and write on it. Bring or mail it to ${sendTo[form.category.en]} at the address above. This is a sample, so nobody will act on it.` },
    ...parts.flatMap(([heading, rows]) => [{ kind: 'heading', text: heading }, { kind: 'fields', rows }]),
    ...sign(promise),
  ]);
}

/** One main topic for each meeting: [title, what the agenda says, what the minutes say]. */
const topics = {
  '2026-12-09': ['2027 meeting calendar', 'Set the dates of the regular meetings for 2027.'],
  '2026-11-18': ['Winter storm readiness', 'Operations report on standby power, crews on call and supplies for the season.', 'Dante Ruiz described standby power at each pump station and the crews on call. The Board asked for an update in January. No vote was needed.'],
  '2026-10-28': ['Brindle Hills water main replacement', 'Accept the finished work and close out the contract.', 'Helen Park reported that the new main is in service. The Board accepted the work, 5 to 0.'],
  '2026-10-14': ['Advanced meter rollout', 'Review the design and the order in which neighborhoods would get new meters.', 'The Board asked for a plan for customers who do not want to use a website to see their use. The item comes back in the new year.'],
  '2026-09-23': ['North Basin intertie study', 'Hear the first findings on an emergency supply connection with a neighboring agency.', 'Helen Park presented three possible routes. The Board asked for the cost of each one.'],
  '2026-09-09': ['Customer assistance program', 'Review how many households were helped this year and the income limits for next year.', 'Emmett Cole presented the numbers. The Board kept the current income limits, 5 to 0.'],
  '2026-08-26': ['Summer water use', 'Compare this summer with the last three and review the watering days.', 'Priya Shah reported on outdoor use. The Board kept the watering days as they are, 4 to 1.'],
  '2026-08-12': ['Well 4 treatment upgrade', 'Review the design at the halfway point.', 'Luz Navarro and Helen Park answered questions about noise and truck traffic. Staff will meet with neighbors before the design is finished.'],
  '2026-07-22': ['Canyon View Reservoir seismic upgrade', 'Hear a progress report on construction and the budget.', 'Helen Park reported that the work is on schedule and within the approved budget.'],
  '2026-07-08': ['Juniper Avenue relocation', 'Review the traffic plan for moving water lines away from the county drainage work.', 'The Board approved the traffic plan, 5 to 0, and asked for signs in English and Spanish.'],
  '2026-06-24': ['Budget for the new fiscal year', 'Hold a public hearing and adopt the operating and capital budgets.', 'Graham Lott presented the budget. Two people spoke at the hearing. The Board adopted it, 5 to 0.'],
  '2026-06-10': ['Draft budget', 'Review the draft operating and capital budgets before the public hearing.', 'The Board asked for more money for leak repairs in the draft. The public hearing was set for June 24.'],
  '2026-05-27': ['Brindle Hills water main replacement', 'Award the construction contract.', 'The Board awarded the contract, 5 to 0. Work was set to begin in June.'],
  '2026-05-13': ['Landscape rebates', 'Consider adding shade trees to the rebate list.', 'Priya Shah presented the change. The Board approved it, 5 to 0.'],
  '2026-04-22': ['Mesa Creek Pump Station', 'Accept the finished work on controls, pumps and standby power.', 'Dante Ruiz reported on the final tests. The Board accepted the work, 5 to 0.'],
  '2026-04-08': ['Water quality report', 'Review the yearly water quality report before it goes to customers.', 'Luz Navarro presented the results. The Board asked for a shorter summary on the first page.'],
  '2026-03-25': ['Advanced meter rollout', 'Choose a firm to design the new meter system.', 'The Board approved the design contract, 4 to 0. One member was absent.'],
  '2026-03-11': ['Water use rules for dry years', 'Review the steps the District would take in a shortage.', 'The Board asked staff to explain the steps in plain words on the website. No vote was needed.'],
};
const meetings = [...readFileSync(join(root, 'content/meetings.ts'), 'utf8').matchAll(/meeting\('((\d{4}-\d\d-\d\d)-regular)'.*?'(\d{4}-\d\d-\d\d) 4:30 p\.m\.'(, '\/documents\/minutes)?/g)];
for (const [, id, date, posted, minutes] of meetings) {
  const [topic, agenda, result] = topics[date];
  const facts = { kind: 'facts', rows: [['Date', longDate(date)], ['Time', '6:00 p.m.'], ['Place', 'District Board Room, 4100 Basin Way, Arroyo Vale']] };
  save(`agendas/${id}.pdf`, `Board of Directors agenda, ${longDate(date)}`, 'Regular meeting, open to everyone', [
    facts,
    { kind: 'heading', text: 'Order of business' },
    { kind: 'list', numbered: true, items: ['Call to order and roll call.', 'Public comment. Anyone may speak for three minutes about District business that is not on this agenda.', 'Consent calendar. Minutes of the last meeting and the monthly list of payments.', `${topic}. ${agenda}`, 'General Manager report.', 'Comments from Board members.', 'Adjournment.'] },
    { kind: 'heading', text: 'Taking part' },
    { kind: 'text', text: 'You can speak about any item before the Board votes on it. Written comments that reach the District Clerk by noon on the day of the meeting go to every Board member.' },
    { kind: 'text', text: 'The Board Room is step-free and has a hearing loop. For an interpreter, captions or other help, call (559) 555-0140 three business days before the meeting.' },
    { kind: 'text', text: `Posted ${longDate(posted)} at 4:30 p.m.` },
  ]);
  if (!minutes) continue;
  save(`minutes/${id}.pdf`, `Board of Directors minutes, ${longDate(date)}`, 'Regular meeting', [
    facts,
    { kind: 'heading', text: 'Call to order' }, { kind: 'text', text: 'The Chair called the meeting to order at 6:00 p.m. A quorum was present.' },
    { kind: 'heading', text: 'Consent calendar' }, { kind: 'text', text: 'The Board approved the minutes of the last meeting and the monthly list of payments with one vote.' },
    { kind: 'heading', text: topic }, { kind: 'text', text: agenda }, { kind: 'text', text: result },
    { kind: 'heading', text: 'Reports and adjournment' }, { kind: 'text', text: 'The General Manager, Mara Ibarra, gave a short report on operations. The Chair then closed the meeting.' },
    { kind: 'text', text: 'Recorded by Nora Feld, District Clerk.' },
  ]);
}

save('finance/financial-transaction-report-2025.pdf', 'Financial transaction report', 'Fiscal year 2025', [
  { kind: 'text', text: 'What the District took in, what it spent, and what was left at the end of the year.' },
  { kind: 'heading', text: 'Totals for the year' },
  { kind: 'facts', rows: [['Operating revenue', '$18,420,000'], ['Operating expenses', '$15,880,000'], ['Capital spending', '$5,410,000'], ['Unrestricted balance at year end', '$8,230,000']] },
  { kind: 'text', text: 'Capital spending came from this year\u2019s revenue and from money set aside in earlier years.' },
]);
save('finance/compensation-report-2025.pdf', 'Board and staff compensation report', 'Calendar year 2025', [
  { kind: 'text', text: 'Total pay and benefits for each group, before taxes.' },
  { kind: 'heading', text: 'Totals by group' },
  { kind: 'facts', rows: [['Board of Directors', '$42,000'], ['General Manager', '$241,000'], ['Executive management', '$784,000'], ['All other employees', '$6,970,000']] },
]);
save('transparency/enterprise-system-catalog-2026.pdf', 'Enterprise system catalog', 'Yearly update, 2026', [
  { kind: 'text', text: 'The main computer systems the District uses to keep information about customers and operations.' },
  { kind: 'heading', text: 'Systems' },
  { kind: 'facts', rows: [['Customer information', 'Billing, account service and payment records. Updated every day.'], ['Asset management', 'Maintenance history and plans for repairs. Updated every day.'], ['Board agendas', 'Meeting packets, agendas and minutes. Updated for each meeting.'], ['Document archive', 'Public notices, policies and records. Updated as needed.']] },
]);

writeFileSync(join(root, 'content/document-sizes.json'), `${JSON.stringify(sizes, null, 1)}\n`);
console.log(`${Object.keys(sizes).length} documents written.`);
