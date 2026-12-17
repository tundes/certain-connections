import "server-only";

import {
  seedChurches,
  seedEvents,
  seedFollowUps,
  seedMembers,
  seedNewcomers,
  seedOutreach,
  seedRegions,
  seedTransfers,
} from "@/data/seed";
import type {
  AdminFeatureKind,
  AdminFeatureStatus,
  Church,
  ChurchEvent,
  FollowUp,
  Member,
  Newcomer,
  OutreachActivity,
  Region,
  Transfer,
} from "@/types";

type Store = {
  regions: Region[];
  churches: Church[];
  members: Member[];
  transfers: Transfer[];
  events: ChurchEvent[];
  newcomers: Newcomer[];
  followUps: FollowUp[];
  outreach: OutreachActivity[];
};

const globalStore = globalThis as typeof globalThis & {
  __certainConnectionsStore?: Partial<Store>;
};

const previousStore = globalStore.__certainConnectionsStore;
const store: Store = {
  regions: previousStore?.regions ?? structuredClone(seedRegions),
  churches: previousStore?.churches ?? structuredClone(seedChurches),
  members: previousStore?.members ?? structuredClone(seedMembers),
  transfers: previousStore?.transfers ?? structuredClone(seedTransfers),
  events: previousStore?.events ?? structuredClone(seedEvents),
  newcomers: previousStore?.newcomers ?? structuredClone(seedNewcomers),
  followUps: previousStore?.followUps ?? structuredClone(seedFollowUps),
  outreach: previousStore?.outreach ?? structuredClone(seedOutreach),
};

globalStore.__certainConnectionsStore = store;

export const dataStore = {
  listRegions: () => structuredClone(store.regions),
  listChurches: () => structuredClone(store.churches),
  listMembers: () => structuredClone(store.members),
  listTransfers: () => structuredClone(store.transfers),
  listEvents: () => structuredClone(store.events),
  listNewcomers: () => structuredClone(store.newcomers),
  listFollowUps: () => structuredClone(store.followUps),
  listOutreach: () => structuredClone(store.outreach),
  getMember: (id: string) => structuredClone(store.members.find((member) => member.id === id)),
  getChurch: (id: string) => structuredClone(store.churches.find((church) => church.id === id)),
  getAdminFeature(kind: AdminFeatureKind, id: string) {
    const records = {
      events: store.events,
      newcomers: store.newcomers,
      "follow-ups": store.followUps,
      outreach: store.outreach,
    };
    return structuredClone(records[kind].find((record) => record.id === id));
  },
  addEvent(event: ChurchEvent) {
    store.events.unshift(structuredClone(event));
  },
  addNewcomer(newcomer: Newcomer) {
    store.newcomers.unshift(structuredClone(newcomer));
  },
  addFollowUp(followUp: FollowUp) {
    store.followUps.unshift(structuredClone(followUp));
  },
  addOutreach(activity: OutreachActivity) {
    store.outreach.unshift(structuredClone(activity));
  },
  updateAdminFeatureStatus(
    kind: AdminFeatureKind,
    id: string,
    status: AdminFeatureStatus,
  ) {
    if (kind === "events") {
      if (status !== "Upcoming" && status !== "Completed" && status !== "Cancelled") {
        throw new Error("Invalid event status.");
      }
      store.events = store.events.map((record) =>
        record.id === id ? { ...record, status } : record,
      );
    } else if (kind === "newcomers") {
      if (
        status !== "First-time Visitor" &&
        status !== "Follow-up Required" &&
        status !== "Contact Made" &&
        status !== "Attending Regularly" &&
        status !== "Interested in Membership" &&
        status !== "Membership Process"
      ) {
        throw new Error("Invalid newcomer stage.");
      }
      store.newcomers = store.newcomers.map((record) =>
        record.id === id ? { ...record, stage: status } : record,
      );
    } else if (kind === "follow-ups") {
      if (status !== "Scheduled" && status !== "Completed" && status !== "Cancelled") {
        throw new Error("Invalid follow-up status.");
      }
      store.followUps = store.followUps.map((record) =>
        record.id === id ? { ...record, status } : record,
      );
    } else {
      throw new Error("Outreach activities do not support status changes.");
    }
  },
  addMember(member: Member) {
    store.members.unshift(structuredClone(member));
  },
  updateMember(id: string, patch: Partial<Member>) {
    store.members = store.members.map((member) =>
      member.id === id ? { ...member, ...patch, id } : member,
    );
  },
  addChurch(church: Church) {
    store.churches.push(structuredClone(church));
  },
  updateChurch(id: string, patch: Partial<Church>) {
    store.churches = store.churches.map((church) =>
      church.id === id ? { ...church, ...patch, id } : church,
    );
  },
  addTransfer(transfer: Transfer) {
    store.transfers.unshift(structuredClone(transfer));
  },
  updateTransfer(id: string, status: Transfer["status"]) {
    store.transfers = store.transfers.map((transfer) =>
      transfer.id === id ? { ...transfer, status } : transfer,
    );
  },
};
