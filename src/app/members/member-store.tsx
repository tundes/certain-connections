"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

export type Member = {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  maritalStatus: string;
  address: string;
  email: string;
  telephone: string;
  workArea: string;
  workStatus: string;
  region: string;
  localChurch: string;
  churchRoles: string[];
};

export type MemberInput = Omit<Member, "id">;

export type Region = {
  id: string;
  name: string;
  overseer: string;
};

export type RegionInput = Omit<Region, "id">;

export type LocalChurch = {
  id: string;
  name: string;
  regionId: string;
  pastor: string;
  address: string;
  email: string;
  telephone: string;
};

export type LocalChurchInput = Omit<LocalChurch, "id">;

const sampleRegions: Region[] = [
  { id: "region-buckinghamshire", name: "Buckinghamshire", overseer: "Pastor Grace Thompson" },
  { id: "region-borough", name: "Borough", overseer: "Pastor Daniel Mensah" },
  { id: "region-bristol", name: "Bristol", overseer: "Pastor Andrew Clarke" },
  { id: "region-dulwich", name: "Dulwich", overseer: "Pastor Naomi Ellis" },
  { id: "region-kent", name: "Kent", overseer: "Pastor James Okoro" },
  { id: "region-plaistow", name: "Plaistow", overseer: "Pastor Lydia Morgan" },
  { id: "region-yorkshire", name: "Yorkshire", overseer: "Pastor Michael Adeyemi" },
];

function createSampleChurch(
  id: string,
  name: string,
  regionId: string,
  pastor: string,
  address: string,
  telephone: string,
): LocalChurch {
  return {
    id: `church-${id}`,
    name,
    regionId,
    pastor,
    address,
    email: `${id}@example.org`,
    telephone,
  };
}

const sampleChurches: LocalChurch[] = [
  createSampleChurch("grace-community", "Grace Community Church", "region-buckinghamshire", "Pastor Sarah Cole", "14 Cedar Lane, Buckinghamshire", "+44 7700 900101"),
  createSampleChurch("new-hope", "New Hope Chapel", "region-borough", "Pastor David Mensah", "82 Willow Street, Borough", "+44 7700 900102"),
  createSampleChurch("st-marks", "St. Mark's Church", "region-bristol", "Pastor Helen Carter", "25 Orchard Road, Bristol", "+44 7700 900103"),
  createSampleChurch("harbor-light", "Harbor Light Church", "region-dulwich", "Pastor Kwame Mensah", "6 Harbor View, Dulwich", "+44 7700 900104"),
  createSampleChurch("riverside", "Riverside Fellowship", "region-kent", "Pastor Naomi Patel", "41 Riverside Walk, Kent", "+44 7700 900105"),
  createSampleChurch("eastgate", "Eastgate Chapel", "region-plaistow", "Pastor Elias Haddad", "9 Eastgate Avenue, Plaistow", "+44 7700 900106"),
  createSampleChurch("harlow", "Harlow", "region-plaistow", "Pastor Ruth Bailey", "1 Market Street, Harlow", "+44 7700 900107"),
  createSampleChurch("romford", "Romford", "region-plaistow", "Pastor Peter Williams", "12 Station Road, Romford", "+44 7700 900108"),
  createSampleChurch("tottenham", "Tottenham", "region-plaistow", "Pastor Esther Okafor", "8 High Road, Tottenham", "+44 7700 900109"),
  createSampleChurch("chingford", "Chingford", "region-plaistow", "Pastor Michael Chen", "5 Station Road, Chingford", "+44 7700 900110"),
  createSampleChurch("norwich", "Norwich", "region-plaistow", "Pastor Grace Ndlovu", "17 Riverside Road, Norwich", "+44 7700 900111"),
  createSampleChurch("great-yarmouth", "Great Yarmouth", "region-plaistow", "Pastor Samuel Brooks", "3 Marine Parade, Great Yarmouth", "+44 7700 900112"),
  createSampleChurch("cambridge", "Cambridge", "region-plaistow", "Pastor Miriam Chen", "22 Mill Road, Cambridge", "+44 7700 900113"),
  createSampleChurch("plaistow", "Plaistow", "region-plaistow", "Pastor Daniel Brooks", "31 Barking Road, Plaistow", "+44 7700 900114"),
  createSampleChurch("mount-olive", "Mount Olive Community Church", "region-yorkshire", "Pastor Miriam Chen", "17 Olive Grove, Yorkshire", "+44 7700 900115"),
  createSampleChurch("northside", "Northside Fellowship", "region-yorkshire", "Pastor Samuel Ndlovu", "33 Cedar Grove, Yorkshire", "+44 7700 900116"),
  createSampleChurch("cedar-grove", "Cedar Grove Church", "region-yorkshire", "Pastor Naomi Ellis", "9 Cedar Grove, Yorkshire", "+44 7700 900117"),
];

export function getMemberName(member: Member) {
  return `${member.firstName} ${member.lastName}`.trim();
}

const sampleMembers: Member[] = [
  {
    id: "MEM-1042",
    firstName: "Amara",
    lastName: "Okafor",
    dateOfBirth: "1987-04-12",
    gender: "Female",
    maritalStatus: "Married",
    address: "14 Cedar Lane, Central City",
    email: "amara.okafor@example.org",
    telephone: "+1 (202) 555-0101",
    workArea: "Education",
    workStatus: "Employed",
    region: "Buckinghamshire",
    localChurch: "Grace Community Church",
    churchRoles: ["Choir", "Community outreach"],
  },
  {
    id: "MEM-1041",
    firstName: "Daniel",
    lastName: "Brooks",
    dateOfBirth: "1976-09-23",
    gender: "Male",
    maritalStatus: "Married",
    address: "82 Willow Street, Central City",
    email: "daniel.brooks@example.org",
    telephone: "+1 (202) 555-0102",
    workArea: "Business",
    workStatus: "Self-employed",
    region: "Borough",
    localChurch: "New Hope Chapel",
    churchRoles: ["Usher"],
  },
  {
    id: "MEM-1040",
    firstName: "Sofia",
    lastName: "Martinez",
    dateOfBirth: "1992-01-08",
    gender: "Female",
    maritalStatus: "Single",
    address: "25 Orchard Road, Central City",
    email: "sofia.martinez@example.org",
    telephone: "+1 (202) 555-0103",
    workArea: "Healthcare",
    workStatus: "Employed",
    region: "Bristol",
    localChurch: "St. Mark's Church",
    churchRoles: ["Youth mentor"],
  },
  {
    id: "MEM-1039",
    firstName: "Kwame",
    lastName: "Mensah",
    dateOfBirth: "1984-06-17",
    gender: "Male",
    maritalStatus: "Married",
    address: "6 Harbor View, Coastal City",
    email: "kwame.mensah@example.org",
    telephone: "+1 (202) 555-0104",
    workArea: "IT",
    workStatus: "Employed",
    region: "Dulwich",
    localChurch: "Harbor Light Church",
    churchRoles: ["Music team"],
  },
  {
    id: "MEM-1038",
    firstName: "Naomi",
    lastName: "Patel",
    dateOfBirth: "1990-11-02",
    gender: "Female",
    maritalStatus: "Single",
    address: "41 Riverside Walk, Coastal City",
    email: "naomi.patel@example.org",
    telephone: "+1 (202) 555-0105",
    workArea: "Healthcare",
    workStatus: "Employed",
    region: "Kent",
    localChurch: "Riverside Fellowship",
    churchRoles: ["Children's ministry"],
  },
  {
    id: "MEM-1037",
    firstName: "Elias",
    lastName: "Haddad",
    dateOfBirth: "1969-03-30",
    gender: "Male",
    maritalStatus: "Widowed",
    address: "9 Eastgate Avenue, Eastern City",
    email: "elias.haddad@example.org",
    telephone: "+1 (202) 555-0106",
    workArea: "Business",
    workStatus: "Retired",
    region: "Plaistow",
    localChurch: "Eastgate Chapel",
    churchRoles: ["Deacon"],
  },
  {
    id: "MEM-1036",
    firstName: "Miriam",
    lastName: "Chen",
    dateOfBirth: "1995-08-14",
    gender: "Female",
    maritalStatus: "Single",
    address: "17 Olive Grove, Eastern City",
    email: "miriam.chen@example.org",
    telephone: "+1 (202) 555-0107",
    workArea: "Education",
    workStatus: "Student",
    region: "Yorkshire",
    localChurch: "Mount Olive Community Church",
    churchRoles: ["Volunteer"],
  },
  {
    id: "MEM-1035",
    firstName: "Samuel",
    lastName: "Ndlovu",
    dateOfBirth: "1981-12-05",
    gender: "Male",
    maritalStatus: "Divorced",
    address: "33 Cedar Grove, Northern City",
    email: "samuel.ndlovu@example.org",
    telephone: "+1 (202) 555-0108",
    workArea: "Other",
    workStatus: "Unemployed",
    region: "Yorkshire",
    localChurch: "Northside Fellowship",
    churchRoles: ["Facilities team"],
  },
];

type MemberStoreValue = {
  members: Member[];
  regions: Region[];
  localChurches: LocalChurch[];
  addMember: (input: MemberInput) => Member;
  updateMember: (id: string, input: MemberInput) => void;
  addRegion: (input: RegionInput) => Region;
  updateRegion: (id: string, input: RegionInput) => void;
  addChurch: (input: LocalChurchInput) => LocalChurch;
  updateChurch: (id: string, input: LocalChurchInput) => void;
};

const MemberStoreContext = createContext<MemberStoreValue | null>(null);

export function ChurchNetworkProvider({ children }: { children: ReactNode }) {
  const [members, setMembers] = useState(sampleMembers);
  const [regions, setRegions] = useState(sampleRegions);
  const [localChurches, setLocalChurches] = useState(sampleChurches);
  const [nextMemberNumber, setNextMemberNumber] = useState(1043);
  const [nextRegionNumber, setNextRegionNumber] = useState(8);
  const [nextChurchNumber, setNextChurchNumber] = useState(18);

  function addMember(input: MemberInput) {
    const member = {
      ...input,
      id: `MEM-${nextMemberNumber}`,
    };
    setMembers((current) => [member, ...current]);
    setNextMemberNumber((current) => current + 1);
    return member;
  }

  function updateMember(id: string, input: MemberInput) {
    setMembers((current) =>
      current.map((member) => (member.id === id ? { ...input, id } : member)),
    );
  }

  function addRegion(input: RegionInput) {
    const region = { ...input, id: `region-${nextRegionNumber}` };
    setRegions((current) => [...current, region]);
    setNextRegionNumber((current) => current + 1);
    return region;
  }

  function updateRegion(id: string, input: RegionInput) {
    const region = regions.find((record) => record.id === id);
    if (!region) throw new Error(`Region ${id} was not found.`);

    setRegions((current) =>
      current.map((record) => (record.id === id ? { ...input, id } : record)),
    );
    setMembers((current) =>
      current.map((member) =>
        member.region === region.name
          ? { ...member, region: input.name }
          : member,
      ),
    );
  }

  function addChurch(input: LocalChurchInput) {
    if (!regions.some((region) => region.id === input.regionId)) {
      throw new Error("A local church must belong to an existing region.");
    }
    const church = { ...input, id: `church-${nextChurchNumber}` };
    setLocalChurches((current) => [...current, church]);
    setNextChurchNumber((current) => current + 1);
    return church;
  }

  function updateChurch(id: string, input: LocalChurchInput) {
    const church = localChurches.find((record) => record.id === id);
    if (!church) throw new Error(`Local church ${id} was not found.`);
    const previousRegionName = regions.find(
      (region) => region.id === church.regionId,
    )?.name;
    const nextRegionName = regions.find(
      (region) => region.id === input.regionId,
    )?.name;
    if (!previousRegionName || !nextRegionName) {
      throw new Error("A local church must belong to an existing region.");
    }

    setLocalChurches((current) =>
      current.map((record) => (record.id === id ? { ...input, id } : record)),
    );
    setMembers((current) =>
      current.map((member) =>
        member.localChurch === church.name &&
        member.region === previousRegionName
          ? {
              ...member,
              localChurch: input.name,
              region: nextRegionName,
            }
          : member,
      ),
    );
  }

  return (
    <MemberStoreContext.Provider
      value={{
        members,
        regions,
        localChurches,
        addMember,
        updateMember,
        addRegion,
        updateRegion,
        addChurch,
        updateChurch,
      }}
    >
      {children}
    </MemberStoreContext.Provider>
  );
}

export function useChurchNetwork() {
  const store = useContext(MemberStoreContext);
  if (!store) {
    throw new Error(
      "useChurchNetwork must be used within a ChurchNetworkProvider.",
    );
  }
  return store;
}
