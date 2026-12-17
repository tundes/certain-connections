import type {
  Church,
  ChurchEvent,
  FollowUp,
  Member,
  Newcomer,
  OutreachActivity,
  Region,
  Transfer,
} from "@/types";

export const seedRegions: Region[] = [
  { id: "REG-BOROUGH", name: "Borough Region", headquarters: "Clapham, London", verification: "Verified", note: "Borough and Clapham may refer to the same headquarters congregation." },
  { id: "REG-PLAISTOW", name: "Plaistow Region", headquarters: "Plaistow, London", verification: "Verified" },
  { id: "REG-WEST-MIDLANDS", name: "West Midlands Region", headquarters: "Birmingham", verification: "Verified" },
  { id: "REG-EAST-MIDLANDS", name: "East Midlands Region", verification: "Pending Verification", note: "Regional grouping is provisional." },
  { id: "REG-GREATER-MANCHESTER", name: "Greater Manchester Region", headquarters: "Reddish, Stockport", verification: "Verified" },
  { id: "REG-YORKSHIRE-HUMBER", name: "Yorkshire and Humber Region", verification: "Verified" },
  { id: "REG-NORTH-EAST-CUMBRIA", name: "North East and Cumbria Region", verification: "Verified" },
  { id: "REG-MERSEYSIDE-WALES", name: "Merseyside and Wales Region", verification: "Pending Verification", note: "Regional administrative grouping requires confirmation." },
  { id: "REG-SCOTLAND", name: "Scotland Region", verification: "Pending Verification", note: "Locations require current-status verification." },
  { id: "REG-UNASSIGNED", name: "Unassigned / Pending Regional Confirmation", verification: "Pending Verification", note: "London and South East administrative assignments are unconfirmed." },
  { id: "REG-SOUTH-WEST", name: "South West Region", verification: "Verified" },
];

const churchLocations: Record<string, string[]> = {
  "REG-BOROUGH": ["Clapham", "Hackney", "Harlesden", "Bournemouth", "Portsmouth", "Southampton", "Salisbury", "Isle of Wight"],
  "REG-PLAISTOW": ["Plaistow", "Tottenham", "Chingford", "Harlow", "Cambridge", "Norwich", "Romford", "Great Yarmouth"],
  "REG-WEST-MIDLANDS": ["Birmingham", "Dudley", "Edgbaston", "Telford", "Wolverhampton", "Walsall", "Stoke-on-Trent", "Worcester", "Crewe", "Redditch", "Warwick"],
  "REG-EAST-MIDLANDS": ["Coventry", "Leicester", "Derby", "Rugby", "Peterborough", "Nottingham", "Lincoln"],
  "REG-GREATER-MANCHESTER": ["Reddish", "Moston", "Oldham", "Wythenshawe", "Bolton", "Rochdale"],
  "REG-YORKSHIRE-HUMBER": ["Leeds", "Sheffield", "Bradford", "Huddersfield", "Hull", "Grimsby"],
  "REG-NORTH-EAST-CUMBRIA": ["Newcastle upon Tyne", "Sunderland", "Middlesbrough", "Hartlepool", "Carlisle", "Workington", "Scarborough"],
  "REG-MERSEYSIDE-WALES": ["Liverpool", "Cardiff", "Swansea", "Newport", "Pontypridd"],
  "REG-SCOTLAND": ["Glasgow", "Aberdeen", "Dundee", "Edinburgh, Granton", "Edinburgh, Sighthill", "Inverness", "Motherwell"],
  "REG-UNASSIGNED": ["Dulwich", "Woolwich", "Hounslow", "Milton Keynes", "Watford", "Basildon"],
  "REG-SOUTH-WEST": ["Bristol"],
};

export const seedChurches: Church[] = seedRegions.flatMap((region) =>
  (churchLocations[region.id] ?? []).map((location, index) => ({
    id: `CH-${region.id.replace("REG-", "")}-${String(index + 1).padStart(2, "0")}`,
    name: `Deeper Life Bible Church ${location}`,
    location,
    regionId: region.id,
    region: region.name,
    verification:
      region.verification === "Pending Verification" ||
      (region.id === "REG-WEST-MIDLANDS" && location === "Edgbaston")
        ? "Pending Verification"
        : "Verified",
    note:
      region.id === "REG-WEST-MIDLANDS" && location === "Edgbaston"
        ? "Birmingham and Edgbaston may overlap; verify as separate congregations."
        : undefined,
  })),
);

const memberSeeds: Array<Omit<Member, "regionId" | "churchId" | "region" | "church" | "transferHistory"> & {
  regionId: string;
  churchId: string;
  transferHistory?: Member["transferHistory"];
}> = [
  { id: "DLUK-2024-001", firstName: "Grace", lastName: "Adeyemi", email: "grace.adeyemi@example.org", phone: "07700 900101", dateOfBirth: "1994-04-12", city: "London", postcode: "SE15 5RS", country: "England", regionId: "REG-BOROUGH", churchId: "CH-BOROUGH-01", status: "Active", joined: "2024-01-14", transferHistory: [] },
  { id: "DLUK-2024-002", firstName: "Daniel", lastName: "Okafor", email: "daniel.okafor@example.org", phone: "07700 900102", city: "Manchester", postcode: "M14 5TP", country: "England", regionId: "REG-GREATER-MANCHESTER", churchId: "CH-GREATER-MANCHESTER-01", status: "Active", joined: "2024-02-03", transferHistory: [] },
  { id: "DLUK-2024-003", firstName: "Esther", lastName: "Williams", email: "esther.williams@example.org", phone: "07700 900103", city: "Birmingham", postcode: "B15 2TT", country: "England", regionId: "REG-WEST-MIDLANDS", churchId: "CH-WEST-MIDLANDS-01", status: "Active", joined: "2024-02-22", transferHistory: [] },
  { id: "DLUK-2024-004", firstName: "Samuel", lastName: "Bello", email: "samuel.bello@example.org", phone: "07700 900104", city: "Leeds", postcode: "LS7 3JB", country: "England", regionId: "REG-YORKSHIRE-HUMBER", churchId: "CH-YORKSHIRE-HUMBER-01", status: "Pending", joined: "2024-03-11", transferHistory: [] },
  { id: "DLUK-2024-005", firstName: "Ruth", lastName: "Mensah", email: "ruth.mensah@example.org", phone: "07700 900105", city: "Cardiff", postcode: "CF24 4HQ", country: "Wales", regionId: "REG-MERSEYSIDE-WALES", churchId: "CH-MERSEYSIDE-WALES-02", status: "Active", joined: "2024-03-28", transferHistory: [] },
  { id: "DLUK-2024-006", firstName: "Joshua", lastName: "Taylor", email: "joshua.taylor@example.org", phone: "07700 900106", city: "Croydon", postcode: "CR0 1LF", country: "England", regionId: "REG-UNASSIGNED", churchId: "CH-UNASSIGNED-01", status: "Inactive", joined: "2024-04-09", transferHistory: [] },
  { id: "DLUK-2024-007", firstName: "Deborah", lastName: "Afolabi", email: "deborah.afolabi@example.org", phone: "07700 900107", city: "Glasgow", postcode: "G2 3AB", country: "Scotland", regionId: "REG-SCOTLAND", churchId: "CH-SCOTLAND-01", status: "Active", joined: "2024-05-16", transferHistory: [] },
  { id: "DLUK-2024-008", firstName: "Michael", lastName: "Thompson", email: "michael.thompson@example.org", phone: "07700 900108", city: "Liverpool", postcode: "L7 8XP", country: "England", regionId: "REG-MERSEYSIDE-WALES", churchId: "CH-MERSEYSIDE-WALES-01", status: "Active", joined: "2024-06-02", transferHistory: [] },
  { id: "DLUK-2024-009", firstName: "Faith", lastName: "Nwosu", email: "faith.nwosu@example.org", phone: "07700 900109", city: "Coventry", postcode: "CV1 4FS", country: "England", regionId: "REG-EAST-MIDLANDS", churchId: "CH-EAST-MIDLANDS-01", status: "Active", joined: "2024-06-25", transferHistory: [] },
  { id: "DLUK-2024-010", firstName: "Emmanuel", lastName: "Davies", email: "emmanuel.davies@example.org", phone: "07700 900110", city: "Belfast", postcode: "BT7 1NN", country: "Northern Ireland", regionId: "REG-NORTH-EAST-CUMBRIA", churchId: "CH-NORTH-EAST-CUMBRIA-01", status: "Pending", joined: "2024-07-13", transferHistory: [] },
  { id: "DLUK-2024-011", firstName: "Peace", lastName: "Eze", email: "peace.eze@example.org", phone: "07700 900111", city: "London", postcode: "SE5 8JF", country: "England", regionId: "REG-BOROUGH", churchId: "CH-BOROUGH-01", status: "Active", joined: "2024-08-05", transferHistory: [] },
  { id: "DLUK-2024-012", firstName: "Joseph", lastName: "MacLeod", email: "joseph.macleod@example.org", phone: "07700 900112", city: "Edinburgh", postcode: "EH8 9YL", country: "Scotland", regionId: "REG-SCOTLAND", churchId: "CH-SCOTLAND-04", status: "Active", joined: "2024-08-19", transferHistory: [] },
  { id: "DLUK-2024-013", firstName: "Joy", lastName: "Oladipo", email: "joy.oladipo@example.org", phone: "07700 900113", city: "Manchester", postcode: "M13 9PL", country: "England", regionId: "REG-GREATER-MANCHESTER", churchId: "CH-GREATER-MANCHESTER-01", status: "Active", joined: "2024-09-07", transferHistory: [] },
  { id: "DLUK-2024-014", firstName: "David", lastName: "Morgan", email: "david.morgan@example.org", phone: "07700 900114", city: "Cardiff", postcode: "CF10 3AT", country: "Wales", regionId: "REG-MERSEYSIDE-WALES", churchId: "CH-MERSEYSIDE-WALES-02", status: "Pending", joined: "2024-09-21", transferHistory: [] },
  { id: "DLUK-2024-015", firstName: "Mary", lastName: "Udo", email: "mary.udo@example.org", phone: "07700 900115", city: "London", postcode: "SW16 2QX", country: "England", regionId: "REG-BOROUGH", churchId: "CH-BOROUGH-08", status: "Active", joined: "2024-10-01", transferHistory: [] },
];

export const seedMembers: Member[] = memberSeeds.map((member) => {
  const church = seedChurches.find((item) => item.id === member.churchId)!;
  const region = seedRegions.find((item) => item.id === member.regionId)!;
  return { ...member, church: church.name, region: region.name, transferHistory: member.transferHistory ?? [] };
});

export const seedTransfers: Transfer[] = [
  { id: "TR-1001", memberId: "DLUK-2024-004", fromChurch: "Deeper Life Bible Church Leeds", toChurch: "Deeper Life Bible Church Reddish", fromChurchId: "CH-YORKSHIRE-HUMBER-01", toChurchId: "CH-GREATER-MANCHESTER-01", reason: "Relocated for work", status: "Pending", requestedAt: "2024-10-04" },
  { id: "TR-1002", memberId: "DLUK-2024-001", fromChurch: "Deeper Life Bible Church Plaistow", toChurch: "Deeper Life Bible Church Clapham", fromChurchId: "CH-PLAISTOW-01", toChurchId: "CH-BOROUGH-01", reason: "Now worshipping closer to home", status: "Completed", requestedAt: "2024-09-18" },
  { id: "TR-1003", memberId: "DLUK-2024-012", fromChurch: "Deeper Life Bible Church Edinburgh, Granton", toChurch: "Deeper Life Bible Church Glasgow", fromChurchId: "CH-SCOTLAND-04", toChurchId: "CH-SCOTLAND-01", reason: "", status: "Rejected", requestedAt: "2024-09-25" },
];

export const seedEvents = [
  {
    id: "EV-1001",
    title: "Community Thanksgiving Service",
    date: "2026-12-20",
    venue: "Clapham",
    regionId: "REG-BOROUGH",
    churchId: "CH-BOROUGH-01",
    category: "Community Event",
    description: "A local thanksgiving and community gathering.",
    status: "Upcoming",
  },
  {
    id: "EV-1002",
    title: "Regional Youth Fellowship",
    date: "2026-11-15",
    venue: "Plaistow",
    regionId: "REG-PLAISTOW",
    churchId: "CH-PLAISTOW-01",
    category: "Youth Event",
    description: "Regional fellowship and youth activities.",
    status: "Completed",
  },
] satisfies ChurchEvent[];

export const seedNewcomers = [
  {
    id: "NC-1001",
    firstName: "Naomi",
    lastName: "Sample",
    email: "naomi.sample@example.org",
    phone: "07700 900201",
    firstVisitDate: "2026-11-22",
    regionId: "REG-BOROUGH",
    churchId: "CH-BOROUGH-01",
    referralSource: "Personal invitation",
    followUpConsent: true,
    stage: "Follow-up Required",
  },
] satisfies Newcomer[];

export const seedFollowUps = [
  {
    id: "FU-1001",
    subject: "Welcome call",
    contactName: "Naomi Sample",
    dueDate: "2026-12-18",
    type: "Call",
    status: "Scheduled",
    notes: "Follow up after first visit.",
    regionId: "REG-BOROUGH",
    churchId: "CH-BOROUGH-01",
  },
] satisfies FollowUp[];

export const seedOutreach: OutreachActivity[] = [
  {
    id: "OA-1001",
    name: "Clapham Community Outreach",
    date: "2026-12-05",
    location: "Clapham High Street",
    regionId: "REG-BOROUGH",
    churchId: "CH-BOROUGH-01",
    peopleReached: 24,
    newConverts: 3,
    agreedFollowUps: 2,
  },
];
