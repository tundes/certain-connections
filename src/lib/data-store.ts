import "server-only";

import { seedChurches, seedMembers, seedRegions, seedTransfers } from "@/data/seed";
import type { Church, Member, Region, Transfer } from "@/types";

type Store = {
  regions: Region[];
  churches: Church[];
  members: Member[];
  transfers: Transfer[];
};

const globalStore = globalThis as typeof globalThis & {
  __certainConnectionsStore?: Store;
};

const store: Store =
  globalStore.__certainConnectionsStore ?? {
    regions: structuredClone(seedRegions),
    churches: structuredClone(seedChurches),
    members: structuredClone(seedMembers),
    transfers: structuredClone(seedTransfers),
  };

globalStore.__certainConnectionsStore = store;

export const dataStore = {
  listRegions: () => structuredClone(store.regions),
  listChurches: () => structuredClone(store.churches),
  listMembers: () => structuredClone(store.members),
  listTransfers: () => structuredClone(store.transfers),
  getMember: (id: string) => structuredClone(store.members.find((member) => member.id === id)),
  getChurch: (id: string) => structuredClone(store.churches.find((church) => church.id === id)),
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
